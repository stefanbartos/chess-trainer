import type { Table } from 'dexie'
import { replay } from '../chess/game'
import {
  db,
  type SavedAttempt,
  type SavedBoard,
  type SavedCompletion,
  type SavedDay,
  type SavedReview,
} from './db'

const APP = 'chess-trainer'
const VERSION = 6

export interface Progress {
  boards: SavedBoard[]
  openingReviews: SavedReview[]
  puzzleAttempts: SavedAttempt[]
  puzzleReviews: SavedReview[]
  endgames: SavedCompletion[]
  lessons: SavedCompletion[]
  days: SavedDay[]
}

export interface Backup extends Progress {
  app: typeof APP
  version: number
  exportedAt: string
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null
const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0
const isTime = (value: unknown) => isCount(value) && (value as number) <= 8.64e15 // latest valid Date

const isBoard = (row: Record<string, unknown>) =>
  row.id === 'free' &&
  Array.isArray(row.moves) &&
  row.moves.every((move) => typeof move === 'string') &&
  replay(row.moves) !== null

const isReview = (row: Record<string, unknown>) =>
  isTime(row.due) &&
  isTime(row.lastReview) &&
  Number.isFinite(row.stability) &&
  (row.stability as number) > 0 &&
  Number.isFinite(row.difficulty) &&
  (row.difficulty as number) >= 1 &&
  (row.difficulty as number) <= 10 &&
  isCount(row.scheduledDays) &&
  isCount(row.reps) &&
  isCount(row.lapses) &&
  isCount(row.state) &&
  (row.state as number) <= 3

const isCompletion = (row: Record<string, unknown>) => isTime(row.completedAt)

const isAttempt = (row: Record<string, unknown>) =>
  isCount(row.puzzleRating) && typeof row.solved === 'boolean' && isTime(row.at)

/**
 * Every table in the database, the backup version that added it, and a check for its rows.
 * Ids of unknown lines or puzzles are fine, because other versions of the app may have them.
 */
const tables: Record<
  keyof Progress,
  { since: number; isRow: (row: Record<string, unknown>) => boolean }
> = {
  boards: { since: 1, isRow: isBoard },
  openingReviews: { since: 2, isRow: isReview },
  puzzleAttempts: { since: 3, isRow: isAttempt },
  puzzleReviews: { since: 3, isRow: isReview },
  endgames: { since: 4, isRow: isCompletion },
  lessons: { since: 5, isRow: isCompletion },
  days: { since: 6, isRow: ({ id }) => /^\d{4}-\d\d-\d\d$/.test(id as string) },
}
const names = Object.keys(tables) as (keyof Progress)[]

export const makeBackup = (progress: Progress, now: Date): Backup => ({
  app: APP,
  version: VERSION,
  exportedAt: now.toISOString(),
  ...progress,
})

/** Reads a backup file. Returns why it can't be used if something is wrong. */
export function parseBackup(text: string): Backup | 'invalid' | 'tooNew' {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return 'invalid'
  }
  if (!isObject(data) || data.app !== APP || !Number.isInteger(data.version)) return 'invalid'
  const version = data.version as number
  if (version > VERSION) return 'tooNew'

  const { exportedAt } = data
  if (typeof exportedAt !== 'string' || Number.isNaN(Date.parse(exportedAt))) return 'invalid'

  const progress: Record<string, unknown> = {}
  for (const name of names) {
    const { since, isRow } = tables[name]
    const rows = version < since ? [] : data[name]
    if (!Array.isArray(rows)) return 'invalid'
    if (!rows.every((row) => isObject(row) && typeof row.id === 'string' && isRow(row))) {
      return 'invalid'
    }
    if (new Set(rows.map((row) => row.id)).size !== rows.length) return 'invalid'
    progress[name] = rows
  }
  return { app: APP, version: VERSION, exportedAt, ...(progress as unknown as Progress) }
}

const stores = () => names.map((name): Table => db.table(name))

export const readProgress = (): Promise<Progress> =>
  db.transaction('r', stores(), async () => {
    const rows = await Promise.all(
      names.map(async (name) => [name, await db.table(name).toArray()]),
    )
    return Object.fromEntries(rows) as Progress
  })

/** Replaces everything, or changes nothing if it fails. */
export const replaceProgress = (progress: Progress): Promise<void> =>
  db.transaction('rw', stores(), async () => {
    for (const name of names) {
      await db.table(name).clear()
      await db.table(name).bulkAdd(progress[name])
    }
  })
