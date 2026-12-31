import { makeFen } from 'chessops/fen'
import { describe, expect, it } from 'vitest'
import { replay } from '../chess/game'
import { translationIssues } from '../i18n/translationIssues'
import { endgames } from './endgames'
import { parseReply, type Score } from './engine'
import { judge } from './judge'
import en from './texts.en.json'
import sk from './texts.sk.json'

it('texts are complete and match the endgames', () => {
  expect(translationIssues({ en, sk })).toEqual([])
  expect(Object.keys(en)).toEqual(endgames.map(({ id }) => id))
})

it.each(endgames)('$id starts from a valid, unfinished position', (endgame) => {
  expect(makeFen(replay([], endgame.fen)!.position.toSetup())).toBe(endgame.fen)
  expect(judge(endgame, [], undefined)).toEqual({ done: false })
})

describe('judge', () => {
  const even: Score = { type: 'cp', value: 0 }
  const twoRooks = '7k/8/8/8/8/8/R7/1R5K w - - 0 1'
  const shuffle = (white: [string, string], black: [string, string], rounds: number) =>
    Array.from({ length: rounds }, (_, i) => [white[i % 2]!, black[i % 2]!]).flat()

  it('mate wins', () => {
    const moves = ['a2a7', 'h8g8', 'b1b8']
    expect(judge({ fen: twoRooks, goal: 'mate' }, moves, even)).toMatchObject({
      success: true,
      reason: 'mate',
    })
  })

  it('stalemate fails a win and completes a draw', () => {
    const fen = '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'
    const drawn = { reason: 'drawn' }
    expect(judge({ fen, goal: 'mate' }, ['f1f7'], even)).toMatchObject({ success: false, ...drawn })
    expect(judge({ fen, goal: 'draw' }, ['f1f7'], even)).toMatchObject({ success: true, ...drawn })
  })

  it('repeating a position three times is a draw', () => {
    const moves = shuffle(['h1g1', 'g1h1'], ['h8g8', 'g8h8'], 4)
    expect(judge({ fen: twoRooks, goal: 'mate' }, moves, even)).toMatchObject({ reason: 'drawn' })
    expect(judge({ fen: twoRooks, goal: 'mate' }, moves.slice(0, 6), even).done).toBe(false)
  })

  it('a new queen counts only if it survives the answer', () => {
    const safe = '8/P7/8/8/8/8/8/K6k w - - 0 1'
    const taken = '8/Pk6/8/8/8/8/8/K7 w - - 0 1'
    const goal = 'promote'
    expect(judge({ fen: safe, goal }, ['a7a8q'], even).done).toBe(false)
    expect(judge({ fen: safe, goal }, ['a7a8q', 'h1g1'], even)).toMatchObject({ success: true })
    expect(judge({ fen: taken, goal }, ['a7a8q', 'b7a8'], even)).toMatchObject({ success: false })
  })

  it('winning the last pawn is enough', () => {
    const fen = '8/8/8/8/8/k7/3p4/K2R4 w - - 0 1'
    expect(judge({ fen, goal: 'winPawn' }, ['d1d2', 'a3b3'], even)).toMatchObject({
      success: true,
      reason: 'pawnWon',
    })
  })

  it('a draw is held after 15 moves, unless the computer is better', () => {
    // Different squares each time, so that nothing repeats three times.
    const fen = '7k/7p/8/8/8/8/P7/K7 w - - 0 1'
    const walk = (squares: string) => {
      const path = squares.split(' ')
      return path.slice(1).map((to, i) => path[i]! + to)
    }
    const white = walk('a1 b1 c1 d1 e1 e2 d2 c2 b2 b3 c3 d3 e3 e4 d4 c4')
    const black = walk('h8 g8 f8 e8 d8 c8 b8 a8 a7 b7 c7 d7 e7 f7 g7 h6')
    const moves = white.flatMap((move, i) => [move, black[i]!])
    const goal = 'draw'
    expect(judge({ fen, goal }, moves, even)).toMatchObject({ success: true, reason: 'held' })
    expect(judge({ fen, goal }, moves, { type: 'cp', value: 400 }).done).toBe(false)
    expect(judge({ fen, goal }, moves.slice(0, 28), even).done).toBe(false)
  })

  it('stops when the computer has a forced mate, but not when the user has one', () => {
    const fen = '7k/7p/8/8/8/8/P7/K7 w - - 0 1'
    const moves = ['a1b1', 'h8g8']
    const at = (value: number) => judge({ fen, goal: 'draw' }, moves, { type: 'mate', value })
    expect(at(5)).toMatchObject({ success: false, reason: 'losing' })
    expect(at(-5).done).toBe(false)
  })
})

describe('parseReply', () => {
  it('takes the last exact score', () => {
    const lines = [
      'info depth 1 score cp 13 nodes 20 pv e7e5',
      'info depth 2 score mate -4 nodes 80 pv e7e5',
      'info depth 3 score cp 900 lowerbound nodes 90',
      'bestmove e7e5 ponder g1f3',
    ]
    expect(parseReply(lines)).toEqual({ uci: 'e7e5', score: { type: 'mate', value: -4 } })
  })

  it('gives up on output it does not understand', () => {
    expect(parseReply(['bestmove (none)'])).toBeNull()
    expect(parseReply([])).toBeNull()
  })
})
