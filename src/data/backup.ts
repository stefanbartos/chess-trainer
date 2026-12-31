import { replay } from '../chess/game'
import type { SavedBoard } from './db'

const APP = 'chess-trainer'
const VERSION = 1

export interface Backup {
  app: typeof APP
  version: number
  exportedAt: string
  boards: SavedBoard[]
}

export const makeBackup = (boards: SavedBoard[], now: Date): Backup => ({
  app: APP,
  version: VERSION,
  exportedAt: now.toISOString(),
  boards,
})

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isSavedBoard = (value: unknown): value is SavedBoard =>
  isObject(value) &&
  value.id === 'free' &&
  Array.isArray(value.moves) &&
  value.moves.every((move) => typeof move === 'string') &&
  replay(value.moves) !== null

/** Reads a backup file. Returns why it can't be used if something is wrong. */
export function parseBackup(text: string): Backup | 'invalid' | 'tooNew' {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return 'invalid'
  }
  if (!isObject(data) || data.app !== APP || !Number.isInteger(data.version)) return 'invalid'
  if ((data.version as number) > VERSION) return 'tooNew'

  const { exportedAt, boards } = data
  if (typeof exportedAt !== 'string' || Number.isNaN(Date.parse(exportedAt))) return 'invalid'
  if (!Array.isArray(boards) || boards.length > 1 || !boards.every(isSavedBoard)) return 'invalid'
  return { app: APP, version: VERSION, exportedAt, boards }
}
