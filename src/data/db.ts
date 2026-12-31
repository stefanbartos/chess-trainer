import { Dexie, type EntityTable } from 'dexie'

export interface SavedBoard {
  id: 'free'
  /** UCI moves from the starting position. */
  moves: string[]
}

/** The first try at a puzzle. */
export interface SavedAttempt {
  /** Lichess puzzle id. */
  id: string
  puzzleRating: number
  /** Without mistakes or hints. */
  solved: boolean
  at: number
}

/** When to repeat an opening line or a puzzle. Times are in milliseconds since 1970. */
export interface SavedReview {
  /** Opening and line, for example "italian/quiet", or a Lichess puzzle id. */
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

/** A completed endgame or lesson. */
export interface SavedCompletion {
  id: string
  completedAt: number
}

/** A local date on which the user finished some training, for example "2026-01-31". */
export interface SavedDay {
  id: string
}

// Everything here is the user's progress and is included in backups (see backup.ts).
export const db = new Dexie('chess-trainer') as Dexie & {
  boards: EntityTable<SavedBoard, 'id'>
  openingReviews: EntityTable<SavedReview, 'id'>
  puzzleAttempts: EntityTable<SavedAttempt, 'id'>
  puzzleReviews: EntityTable<SavedReview, 'id'>
  endgames: EntityTable<SavedCompletion, 'id'>
  lessons: EntityTable<SavedCompletion, 'id'>
  days: EntityTable<SavedDay, 'id'>
}

db.version(1).stores({ boards: 'id' })
db.version(2).stores({ openingReviews: 'id' })
db.version(3).stores({ puzzleAttempts: 'id', puzzleReviews: 'id' })
db.version(4).stores({ endgames: 'id' })
db.version(5).stores({ lessons: 'id' })
db.version(6).stores({ days: 'id' })
