import { replay } from '../chess/game'
import { db, type SavedBoard, type SavedReview } from './db'

const APP = 'chess-trainer'
const VERSION = 2 // 2 added openingReviews

export interface Progress {
  boards: SavedBoard[]
  openingReviews: SavedReview[]
}

export interface Backup extends Progress {
  app: typeof APP
  version: number
  exportedAt: string
}

export const makeBackup = (progress: Progress, now: Date): Backup => ({
  app: APP,
  version: VERSION,
  exportedAt: now.toISOString(),
  ...progress,
})

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isSavedBoard = (value: unknown): value is SavedBoard =>
  isObject(value) &&
  value.id === 'free' &&
  Array.isArray(value.moves) &&
  value.moves.every((move) => typeof move === 'string') &&
  replay(value.moves) !== null

const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0
const isTime = (value: unknown) => isCount(value) && (value as number) <= 8.64e15 // latest valid Date

// Lines this version does not know are kept, because newer versions may have more or fewer.
const isSavedReview = (value: unknown): value is SavedReview =>
  isObject(value) &&
  typeof value.id === 'string' &&
  isTime(value.due) &&
  isTime(value.lastReview) &&
  Number.isFinite(value.stability) &&
  (value.stability as number) > 0 &&
  Number.isFinite(value.difficulty) &&
  (value.difficulty as number) >= 1 &&
  (value.difficulty as number) <= 10 &&
  isCount(value.scheduledDays) &&
  isCount(value.reps) &&
  isCount(value.lapses) &&
  isCount(value.state) &&
  (value.state as number) <= 3

const isTable = <T extends { id: string }>(
  value: unknown,
  isRow: (row: unknown) => row is T,
): value is T[] =>
  Array.isArray(value) &&
  value.every(isRow) &&
  new Set(value.map((row) => row.id)).size === value.length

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

  const { exportedAt, boards } = data
  const openingReviews = version < 2 ? [] : data.openingReviews
  if (typeof exportedAt !== 'string' || Number.isNaN(Date.parse(exportedAt))) return 'invalid'
  if (!isTable(boards, isSavedBoard) || !isTable(openingReviews, isSavedReview)) return 'invalid'
  return { app: APP, version: VERSION, exportedAt, boards, openingReviews }
}

export const readProgress = (): Promise<Progress> =>
  db.transaction('r', db.boards, db.openingReviews, async () => ({
    boards: await db.boards.toArray(),
    openingReviews: await db.openingReviews.toArray(),
  }))

/** Replaces everything, or changes nothing if it fails. */
export const replaceProgress = ({ boards, openingReviews }: Progress): Promise<void> =>
  db.transaction('rw', db.boards, db.openingReviews, async () => {
    await db.boards.clear()
    await db.openingReviews.clear()
    await db.boards.bulkAdd(boards)
    await db.openingReviews.bulkAdd(openingReviews)
  })
