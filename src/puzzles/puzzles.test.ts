import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { replay } from '../chess/game'
import { bucketsByDistance, parseRow, pickPuzzle, type Puzzle } from './puzzles'
import { schedule } from '../data/reviews'
import { planReview } from './progress'
import { nextRating, ratingAfter, startRating } from './rating'
import { perBucket, themes } from './selection'

const read = (bucket: number) =>
  (JSON.parse(readFileSync(`public/puzzles/${bucket}.json`, 'utf8')) as []).map(parseRow)

describe('puzzle files', () => {
  const buckets = bucketsByDistance(1000).map((bucket) => ({ bucket, puzzles: read(bucket) }))

  it.each(buckets)('$bucket has valid puzzles', ({ bucket, puzzles }) => {
    expect(puzzles).toHaveLength(perBucket)
    for (const { id, fen, moves, rating } of puzzles) {
      expect(replay(moves, fen), id).not.toBeNull()
      expect(moves.length % 2, id).toBe(0) // ends with the user's move
      expect(Math.floor(rating / 100) * 100, id).toBe(bucket)
    }
  })

  // Some themes are rare at low ratings; the app then looks in the next file.
  it.each(themes)('have enough puzzles for %s', (theme) => {
    const all = buckets.flatMap(({ puzzles }) => puzzles)
    expect(all.filter((puzzle) => puzzle.themes.includes(theme)).length).toBeGreaterThan(300)
  })

  it('have no puzzle twice', () => {
    const ids = buckets.flatMap(({ puzzles }) => puzzles.map(({ id }) => id))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('pickPuzzle', () => {
  const puzzle = (id: string, rating: number, theme: Puzzle['themes'][number]): Puzzle => ({
    id,
    fen: '',
    moves: [],
    rating,
    themes: [theme],
  })
  const all = [puzzle('a', 1010, 'fork'), puzzle('b', 1020, 'pin'), puzzle('c', 1700, 'fork')]
  const load = async (bucket: number) =>
    all.filter(({ rating }) => Math.floor(rating / 100) * 100 === bucket)
  const pick = (theme: 'fork' | null, seen: string[]) =>
    pickPuzzle({ rating: 1000, theme, seen: new Set(seen) }, load, () => 0)

  it('stays close to the rating, skips seen puzzles and widens the search', async () => {
    expect((await pick(null, []))?.id).toBe('a')
    expect((await pick(null, ['a']))?.id).toBe('b')
    expect((await pick('fork', ['a']))?.id).toBe('c')
    expect(await pick('fork', ['a', 'c'])).toBeNull()
  })
})

describe('rating', () => {
  it('rises for solving and falls for failing, more for surprising results', () => {
    const change = (puzzle: number, solved: boolean) => nextRating(1000, 50, puzzle, solved) - 1000
    expect(change(1000, true)).toBe(10)
    expect(change(1000, false)).toBe(-10)
    expect(change(1400, true)).toBeGreaterThan(change(600, true))
    expect(nextRating(400, 0, 600, false)).toBe(400)
  })

  it('does not depend on the order in which attempts are stored', () => {
    const attempts = [
      { id: 'a', puzzleRating: 1000, solved: true, at: 1 },
      { id: 'b', puzzleRating: 1200, solved: false, at: 2 },
      { id: 'c', puzzleRating: 1100, solved: true, at: 3 },
    ]
    expect(ratingAfter([])).toBe(startRating)
    expect(ratingAfter(attempts.toReversed())).toBe(ratingAfter(attempts))
  })
})

it('a failed puzzle stops coming back after repeated success', () => {
  let review = schedule('x', undefined, 3, new Date(0))
  let reviews = 0
  for (;;) {
    reviews++
    const next = planReview(review, 0, new Date(review.due))
    if (!next) break
    expect(next.due).toBeGreaterThan(review.due)
    review = next
  }
  expect(reviews).toBeGreaterThan(1)
  expect(reviews).toBeLessThan(8)
})
