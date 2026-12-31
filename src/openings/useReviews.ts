import { useEffect, useState } from 'react'
import { db, type SavedReview } from '../data/db'
import { isDue } from '../data/reviews'
import { allLines } from './library'

export interface Reviews {
  byLine: ReadonlyMap<string, SavedReview>
  /** When they were loaded; what is due is decided for this moment. */
  now: Date
}

/** Null while loading. Empty when the browser blocks storage. */
export function useReviews(): Reviews | null {
  const [reviews, setReviews] = useState<Reviews | null>(null)

  useEffect(() => {
    let active = true
    db.openingReviews
      .toArray()
      .catch(() => [])
      .then((rows) => {
        if (active)
          setReviews({ byLine: new Map(rows.map((row) => [row.id, row])), now: new Date() })
      })
    return () => {
      active = false
    }
  }, [])

  return reviews
}

/** Lines to repeat today, the longest overdue first. */
export const dueLines = ({ byLine, now }: Reviews) =>
  allLines
    .flatMap((entry) => {
      const review = byLine.get(entry.key)
      return review && isDue(review, now) ? [{ ...entry, review }] : []
    })
    .toSorted((a, b) => a.review.due - b.review.due)
