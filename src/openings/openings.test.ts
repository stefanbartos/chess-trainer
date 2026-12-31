import { makeFen } from 'chessops/fen'
import { describe, expect, it } from 'vitest'
import { replay } from '../chess/game'
import { type Messages, translationIssues } from '../i18n/translationIssues'
import { isUsersPly, lineMoves } from './library'
import { openings } from './openings'
import en from './texts.en.json'
import sk from './texts.sk.json'

describe('opening texts', () => {
  it('are complete in both languages', () => {
    expect(translationIssues({ en, sk })).toEqual([])
  })

  it('cover exactly the openings and lines that exist', () => {
    const outline = (texts: Messages) =>
      Object.entries(texts).map(([id, text]) => [id, Object.keys((text as Messages).lines!)])
    expect(outline(en)).toEqual(openings.map(({ id, lines }) => [id, lines.map((l) => l.id)]))
  })
})

describe.each(openings)('$id', ({ side, lines }) => {
  it('has legal lines that end with the user’s move', () => {
    for (const line of lines) {
      const moves = lineMoves(line)
      expect(
        replay(moves)
          ?.sans.map((san) => san.replace(/[+#]/, ''))
          .join(' '),
      ).toBe(line.moves)
      expect(isUsersPly(moves.length - 1, side), line.id).toBe(true)
    }
  })

  it('always wants the same move in the same position', () => {
    const answers = new Map<string, string>()
    for (const line of lines) {
      const moves = lineMoves(line)
      moves.forEach((move, ply) => {
        if (!isUsersPly(ply, side)) return
        const fen = makeFen(replay(moves.slice(0, ply))!.position.toSetup())
        expect(answers.get(fen) ?? move, `${line.id} move ${ply}`).toBe(move)
        answers.set(fen, move)
      })
    }
  })
})
