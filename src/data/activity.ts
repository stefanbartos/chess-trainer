import { db } from './db'

/** The user's local date as "2026-01-31". */
export const dayId = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')

/** Notes that the user finished some training today. */
export function recordActivity() {
  // A missed day is not worth an error message; the result itself reports failed saves.
  db.days.put({ id: dayId(new Date()) }).catch(() => {})
}

/** Days in a row with training. Today does not break the streak before it is over. */
export function streak(days: ReadonlySet<string>, now: Date): number {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  if (!days.has(dayId(day))) day.setDate(day.getDate() - 1)
  let count = 0
  while (days.has(dayId(day))) {
    count++
    day.setDate(day.getDate() - 1)
  }
  return count
}
