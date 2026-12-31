import { useEffect, useState } from 'react'
import { db } from './db'

/** Ids of completed endgames or lessons. Empty while loading or when storage is blocked. */
export function useCompleted(table: 'endgames' | 'lessons'): ReadonlySet<string> {
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set())

  useEffect(() => {
    let active = true
    db[table].toArray().then(
      (rows) => {
        if (active) setCompleted(new Set(rows.map(({ id }) => id)))
      },
      () => {},
    )
    return () => {
      active = false
    }
  }, [table])

  return completed
}
