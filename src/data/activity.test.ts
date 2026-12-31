import { expect, it } from 'vitest'
import { dayId, streak } from './activity'

const now = new Date(2026, 2, 30, 0, 30) // right after a clock change in Europe

it('formats local days', () => {
  expect(dayId(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
})

it.each([
  ['no training', [], 0],
  ['only today', ['2026-03-30'], 1],
  ['not yet today', ['2026-03-29', '2026-03-28'], 2],
  ['across the clock change', ['2026-03-30', '2026-03-29', '2026-03-28', '2026-03-27'], 4],
  ['a gap', ['2026-03-30', '2026-03-28'], 1],
  ['ended', ['2026-03-28'], 0],
])('%s', (_, days, expected) => {
  expect(streak(new Set(days), now)).toBe(expected)
})
