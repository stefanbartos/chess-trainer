import { Dexie, type EntityTable } from 'dexie'

export interface SavedBoard {
  id: 'free'
  /** UCI moves from the starting position. */
  moves: string[]
}

/** When to repeat an opening line. Times are in milliseconds since 1970. */
export interface SavedReview {
  /** Opening and line, for example "italian/quiet". */
  id: string
  due: number
  lastReview: number
  stability: number
  difficulty: number
  scheduledDays: number
  reps: number
  lapses: number
  state: 0 | 1 | 2 | 3
}

// Everything here is the user's progress and is included in backups (see backup.ts).
export const db = new Dexie('chess-trainer') as Dexie & {
  boards: EntityTable<SavedBoard, 'id'>
  openingReviews: EntityTable<SavedReview, 'id'>
}

db.version(1).stores({ boards: 'id' })
db.version(2).stores({ openingReviews: 'id' })
