import { db, type SavedAttempt, type SavedReview } from '../data/db'
import { isDue, schedule } from '../data/reviews'
import { bucketOf, loadBucket, type Puzzle } from './puzzles'

/** After this many days between reviews, a puzzle counts as learned and stops coming back. */
const learnedAfterDays = 21

export interface PuzzleProgress {
  attempts: SavedAttempt[]
  reviews: SavedReview[]
}

/** Resolves to empty progress when the browser blocks storage. */
export const loadPuzzleProgress = (): Promise<PuzzleProgress> =>
  Promise.all([db.puzzleAttempts.toArray(), db.puzzleReviews.toArray()]).then(
    ([attempts, reviews]) => ({ attempts, reviews }),
    () => ({ attempts: [], reviews: [] }),
  )

/** Saves the first try at a puzzle. A failed one is also planned for review. */
export async function saveAttempt(puzzle: Puzzle, mistakes: number, now: Date) {
  const attempt: SavedAttempt = {
    id: puzzle.id,
    puzzleRating: puzzle.rating,
    solved: mistakes === 0,
    at: now.getTime(),
  }
  await db.transaction('rw', db.puzzleAttempts, db.puzzleReviews, async () => {
    await db.puzzleAttempts.put(attempt)
    if (mistakes) await db.puzzleReviews.put(schedule(puzzle.id, undefined, mistakes, now))
  })
}

/** The next plan for a reviewed puzzle, or null once it is learned. */
export function planReview(previous: SavedReview, mistakes: number, now: Date) {
  const next = schedule(previous.id, previous, mistakes, now)
  return next.scheduledDays >= learnedAfterDays ? null : next
}

export async function saveReview(next: SavedReview | null, id: string) {
  if (next) await db.puzzleReviews.put(next)
  else await db.puzzleReviews.delete(id)
}

export const dueReviews = ({ reviews }: PuzzleProgress, now: Date) =>
  reviews.filter((review) => isDue(review, now)).toSorted((a, b) => a.due - b.due)

/** Finds the puzzles to review today. Ones that are no longer in the app are left out. */
export async function loadDuePuzzles(progress: PuzzleProgress, now: Date) {
  const ratings = new Map(progress.attempts.map(({ id, puzzleRating }) => [id, puzzleRating]))
  const found = await Promise.all(
    dueReviews(progress, now).map(async (review) => {
      const rating = ratings.get(review.id)
      if (rating === undefined) return []
      const puzzle = (await loadBucket(bucketOf(rating))).find(({ id }) => id === review.id)
      return puzzle ? [{ puzzle, review }] : []
    }),
  )
  return found.flat()
}
