import { describe, expect, it } from 'vitest'
import { makeBackup, parseBackup } from './backup'
import { schedule } from './reviews'

const review = schedule('italian/quiet', undefined, 1, new Date(0))
const attempt = { id: 'abc12', puzzleRating: 900, solved: true, at: 5 }
const backup = makeBackup(
  {
    boards: [{ id: 'free', moves: ['e2e4', 'c7c5'] }],
    openingReviews: [review],
    puzzleAttempts: [attempt],
    puzzleReviews: [review],
    endgames: [{ id: 'queen', completedAt: 7 }],
    lessons: [{ id: 'fork', completedAt: 8 }],
    days: [{ id: '2026-01-31' }],
  },
  new Date(0),
)
const variant = (change: object) => JSON.stringify({ ...backup, ...change })

describe('parseBackup', () => {
  it('reads back what was exported', () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup)
  })

  it('reads version 1, which had only the free board', () => {
    const old = variant({
      version: 1,
      openingReviews: undefined,
      puzzleAttempts: undefined,
      puzzleReviews: undefined,
      endgames: undefined,
      lessons: undefined,
      days: undefined,
    })
    expect(parseBackup(old)).toEqual({
      ...backup,
      openingReviews: [],
      puzzleAttempts: [],
      puzzleReviews: [],
      endgames: [],
      lessons: [],
      days: [],
    })
  })

  it.each([
    ['text that is not JSON', 'nope'],
    ['JSON that is not an object', 'null'],
    ['a file from another app', variant({ app: 'other' })],
    ['a bad date', variant({ exportedAt: 'yesterday' })],
    ['missing progress', variant({ boards: undefined })],
    ['missing openings', variant({ openingReviews: undefined })],
    ['a bad attempt', variant({ puzzleAttempts: [{ ...attempt, solved: 'yes' }] })],
    ['illegal moves', variant({ boards: [{ id: 'free', moves: ['e2e5'] }] })],
    ['duplicate boards', variant({ boards: [backup.boards[0], backup.boards[0]] })],
    ['duplicate reviews', variant({ openingReviews: [review, review] })],
    ['a bad review', variant({ openingReviews: [{ ...review, due: 'soon' }] })],
    ['an impossible difficulty', variant({ openingReviews: [{ ...review, difficulty: 99 }] })],
  ])('rejects %s', (_, text) => {
    expect(parseBackup(text)).toBe('invalid')
  })

  it('recognises a backup from a newer version of the app', () => {
    expect(parseBackup(variant({ version: 7 }))).toBe('tooNew')
  })
})
