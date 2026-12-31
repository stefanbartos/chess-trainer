import { makeFen } from 'chessops/fen'
import { describe, expect, it } from 'vitest'
import { replay, sanToUci } from '../chess/game'
import { type Messages, translationIssues } from '../i18n/translationIssues'
import { isRight } from './check'
import { lessons } from './lessons'
import en from './texts.en.json'
import sk from './texts.sk.json'

it('texts are complete and match the lessons', () => {
  expect(translationIssues({ en, sk } as unknown as Record<string, Messages>)).toEqual([])
  expect(Object.entries(en).map(([id, { steps }]) => [id, steps.length])).toEqual(
    lessons.map(({ id, steps }) => [id, steps.length]),
  )
})

describe.each(lessons)('$id', ({ steps }) => {
  it('has valid positions and solutions', () => {
    for (const step of steps) {
      const start = replay([], step.fen)!.position
      expect(makeFen(start.toSetup())).toBe(step.fen)
      expect(start.turn).toBe('white')
      const { sans, position } = replay(sanToUci(step.moves, step.fen), step.fen)!
      expect(sans.join(' ')).toBe(step.moves)
      expect(sans.length % 2, 'ends with the user’s move').toBe(1)
      if (step.accept === 'mate') expect(position.isCheckmate()).toBe(true)
      if (step.accept === 'check') expect(position.isCheck()).toBe(true)
    }
  })
})

it('stalemate lessons warn about real stalemates', () => {
  const [first, second] = lessons.find(({ id }) => id === 'stalemate')!.steps
  expect(replay(['c1c7'], first!.fen)!.position.isStalemate()).toBe(true)
  expect(replay(['g1g6'], second!.fen)!.position.isStalemate()).toBe(true)
})

describe('isRight', () => {
  const fen = '4k3/8/8/8/8/8/8/R5K1 w - - 0 1'
  const right = (accept: 'check' | 'any' | undefined, move: string) =>
    isRight({ fen, accept }, ['a1a8'], [], move)

  it('accepts the solution, and other moves only when the step says so', () => {
    expect(right(undefined, 'a1a8')).toBe(true)
    expect(right(undefined, 'a1e1')).toBe(false)
    expect(right('check', 'a1e1')).toBe(true)
    expect(right('check', 'a1a2')).toBe(false)
    expect(right('any', 'a1a2')).toBe(true)
  })
})
