import { Chess } from 'chessops/chess'
import { parseFen } from 'chessops/fen'
import { makeSan } from 'chessops/san'
import { describe, expect, it } from 'vitest'
import { replay, statusOf } from './game'
import { localizeSan, parseTypedMove } from './notation'

const fromFen = (fen: string) => Chess.fromSetup(parseFen(fen).unwrap()).unwrap()

describe('replay', () => {
  it('plays moves and writes them down', () => {
    const game = replay(['e2e4', 'e7e5', 'g1f3'])
    expect(game?.sans).toEqual(['e4', 'e5', 'Nf3'])
  })

  it('rejects illegal and unreadable moves', () => {
    expect(replay(['e2e5'])).toBeNull()
    expect(replay(['hello'])).toBeNull()
  })
})

describe('statusOf', () => {
  it.each([
    ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'whiteToMove'],
    ['rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3', 'blackWins'],
    ['7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', 'stalemate'],
    ['7k/8/6K1/8/8/8/8/8 b - - 0 1', 'insufficientMaterial'],
    ['7k/8/8/8/8/8/8/K6R b - - 0 1', 'blackInCheck'],
  ])('%s is %s', (fen, status) => {
    expect(statusOf(fromFen(fen))).toBe(status)
  })
})

describe('notation', () => {
  it('uses Slovak piece letters only in Slovak', () => {
    expect(localizeSan('Nbd7', 'sk')).toBe('Jbd7')
    expect(localizeSan('bxa8=Q+', 'sk')).toBe('bxa8=D+')
    expect(localizeSan('Kxe2', 'sk')).toBe('Kxe2')
    expect(localizeSan('O-O', 'sk')).toBe('O-O')
    expect(localizeSan('Nbd7', 'en')).toBe('Nbd7')
  })

  const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  const castle = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'
  const promote = '7k/P7/8/8/8/8/8/K7 w - - 0 1'
  const bishopOrPawn = '7k/8/8/8/2p5/1P6/B7/K7 w - - 0 1'
  it.each([
    [start, 'Nf3', 'Nf3'],
    [start, 'nf3', 'Nf3'],
    [start, ' Jf3 ', 'Nf3'],
    [start, 'g1f3', 'Nf3'],
    [start, 'd4', 'd4'],
    [castle, '0-0', 'O-O'],
    [castle, 'o-o-o', 'O-O-O'],
    [castle, 'e1g1', 'O-O'],
    [castle, 'Vb1', 'Rb1'],
    [promote, 'a8=D', 'a8=Q+'],
    [promote, 'a8q', 'a8=Q+'],
    [promote, 'a8=J', 'a8=N'],
    [promote, 'a7a8r', 'a8=R+'],
    [bishopOrPawn, 'bxc4', 'bxc4'],
    [bishopOrPawn, 'Sb1', 'Bb1'],
  ])('in %s reads "%s" as %s', (fen, typed, expected) => {
    const position = fromFen(fen)
    const move = parseTypedMove(position, typed)
    expect(move && makeSan(position, move)).toBe(expected)
  })

  it.each(['', 'Nf6', 'e5', 'xyz'])('rejects "%s" in the starting position', (typed) => {
    expect(parseTypedMove(fromFen(start), typed)).toBeUndefined()
  })
})
