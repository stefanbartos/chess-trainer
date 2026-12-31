import { dueLines } from '../openings/useReviews'
import { dueReviews } from '../puzzles/progress'
import { ratingAfter } from '../puzzles/rating'
import { streak } from './activity'
import { readProgress } from './backup'

/** What the home page shows. Loaded separately, so that the page itself appears at once. */
export async function loadHomeSummary(now: Date) {
  const progress = await readProgress()
  const byLine = new Map(progress.openingReviews.map((review) => [review.id, review]))
  return {
    due: {
      tactics: dueReviews({ attempts: [], reviews: progress.puzzleReviews }, now).length,
      openings: dueLines({ byLine, now }).length,
    },
    rating: progress.puzzleAttempts.length ? ratingAfter(progress.puzzleAttempts) : null,
    streak: streak(new Set(progress.days.map(({ id }) => id)), now),
  }
}
export type HomeSummary = Awaited<ReturnType<typeof loadHomeSummary>>
