import type { SavedAttempt } from '../data/db'

export const startRating = 1000
const lowest = 400

/** Elo rating. It moves fast at first, to find the user's level, and settles later. */
export function nextRating(rating: number, played: number, puzzle: number, solved: boolean) {
  const expected = 1 / (1 + 10 ** ((puzzle - rating) / 400))
  const speed = played < 10 ? 80 : played < 30 ? 40 : 20
  return Math.max(lowest, rating + speed * ((solved ? 1 : 0) - expected))
}

/** The rating is always worked out from the attempts, so the two can never disagree. */
export const ratingAfter = (attempts: readonly SavedAttempt[]) =>
  Math.round(
    attempts
      .toSorted((a, b) => a.at - b.at)
      .reduce(
        (rating, { puzzleRating, solved }, played) =>
          nextRating(rating, played, puzzleRating, solved),
        startRating,
      ),
  )
