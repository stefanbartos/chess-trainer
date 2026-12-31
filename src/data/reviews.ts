import { type Card, createEmptyCard, fsrs, Rating } from 'ts-fsrs'
import type { SavedReview } from './db'

// Whole days only: nobody has to come back in ten minutes.
const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false })

/** Works out when to repeat something, based on how many mistakes were made this time. */
export function schedule(
  id: string,
  previous: SavedReview | undefined,
  mistakes: number,
  now: Date,
): SavedReview {
  const card: Card = previous
    ? {
        due: new Date(previous.due),
        last_review: new Date(previous.lastReview),
        stability: previous.stability,
        difficulty: previous.difficulty,
        scheduled_days: previous.scheduledDays,
        reps: previous.reps,
        lapses: previous.lapses,
        state: previous.state,
        learning_steps: 0,
      }
    : createEmptyCard(now)
  const grade = mistakes === 0 ? Rating.Good : mistakes === 1 ? Rating.Hard : Rating.Again
  const next = scheduler.next(card, now, grade).card
  return {
    id,
    due: next.due.getTime(),
    lastReview: now.getTime(),
    stability: next.stability,
    difficulty: next.difficulty,
    scheduledDays: next.scheduled_days,
    reps: next.reps,
    lapses: next.lapses,
    state: next.state,
  }
}

/** Due at any time today counts as due now. */
export function isDue(review: SavedReview, now: Date): boolean {
  const endOfToday = new Date(now)
  endOfToday.setHours(24, 0, 0, 0)
  return review.due < endOfToday.getTime()
}
