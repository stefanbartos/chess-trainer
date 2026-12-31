import { describe, expect, it } from 'vitest'
import { isDue, schedule } from './reviews'

const DAY = 24 * 60 * 60 * 1000
const now = new Date(2026, 0, 10, 15)
const later = (days: number) => new Date(now.getTime() + days * DAY)

describe('schedule', () => {
  it('waits longer after each perfect review', () => {
    const first = schedule('x', undefined, 0, now)
    const second = schedule('x', first, 0, new Date(first.due))
    expect(first.scheduledDays).toBeGreaterThanOrEqual(1)
    expect(second.scheduledDays).toBeGreaterThan(first.scheduledDays)
  })

  it('comes back sooner the more mistakes there were', () => {
    const known = schedule('x', undefined, 0, now)
    const at = new Date(known.due)
    const [perfect, one, many] = [0, 1, 5].map((n) => schedule('x', known, n, at).scheduledDays)
    expect(perfect).toBeGreaterThan(one!)
    expect(one).toBeGreaterThan(many!)
    expect(many).toBeGreaterThanOrEqual(1)
  })
})

describe('isDue', () => {
  const review = schedule('x', undefined, 0, now)
  it.each([
    ['later today', new Date(2026, 0, 10, 23, 59), true],
    ['long ago', later(-30), true],
    ['tomorrow morning', new Date(2026, 0, 11, 0, 0), false],
  ])('due %s', (_, due, expected) => {
    expect(isDue({ ...review, due: due.getTime() }, now)).toBe(expected)
  })
})
