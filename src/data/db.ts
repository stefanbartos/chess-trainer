import { Dexie, type EntityTable } from 'dexie'

export interface SavedBoard {
  id: 'free'
  /** UCI moves from the starting position. */
  moves: string[]
}

// Everything here is the user's progress and is included in backups (see backup.ts).
export const db = new Dexie('chess-trainer') as Dexie & {
  boards: EntityTable<SavedBoard, 'id'>
}

db.version(1).stores({ boards: 'id' })
