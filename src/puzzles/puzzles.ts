import { firstBucket, lastBucket, type Theme } from './selection'

export interface Puzzle {
  id: string
  /** Position before the other side's move that starts the puzzle. */
  fen: string
  /** UCI moves. The other side plays the first one, then the sides alternate. */
  moves: string[]
  rating: number
  themes: Theme[]
}

/** A row of public/puzzles/*.json, written by scripts/build-puzzles.mjs. */
export type PuzzleRow = [id: string, fen: string, moves: string, rating: number, themes: Theme[]]

export const parseRow = ([id, fen, moves, rating, themes]: PuzzleRow): Puzzle => ({
  id,
  fen,
  moves: moves.split(' '),
  rating,
  themes,
})

const files = new Map<number, Promise<Puzzle[]>>()

async function fetchBucket(bucket: number): Promise<Puzzle[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}puzzles/${bucket}.json`)
  if (!response.ok) throw new Error(`Puzzles ${bucket}: HTTP ${response.status}`)
  return ((await response.json()) as PuzzleRow[]).map(parseRow)
}

export function loadBucket(bucket: number): Promise<Puzzle[]> {
  let file = files.get(bucket)
  if (!file) {
    file = fetchBucket(bucket)
    files.set(bucket, file)
    file.catch(() => files.delete(bucket)) // so that it can be tried again
  }
  return file
}

export const bucketOf = (rating: number) =>
  Math.min(lastBucket, Math.max(firstBucket, Math.floor(rating / 100) * 100))

/** All files, the one closest to the rating first. */
export function bucketsByDistance(rating: number): number[] {
  const count = (lastBucket - firstBucket) / 100 + 1
  const distance = (bucket: number) => Math.abs(bucket + 50 - rating)
  return Array.from({ length: count }, (_, i) => firstBucket + i * 100).toSorted(
    (a, b) => distance(a) - distance(b),
  )
}

interface Wanted {
  rating: number
  theme: Theme | null
  /** Ids of puzzles the user has already tried. */
  seen: ReadonlySet<string>
}

/** Picks a new puzzle close to the user's rating, or null when none are left. */
export async function pickPuzzle(
  { rating, theme, seen }: Wanted,
  load = loadBucket,
  random = Math.random,
): Promise<Puzzle | null> {
  for (const bucket of bucketsByDistance(rating)) {
    const fresh = (await load(bucket)).filter(
      (puzzle) => !seen.has(puzzle.id) && (!theme || puzzle.themes.includes(theme)),
    )
    if (fresh.length) return fresh[Math.floor(random() * fresh.length)]!
  }
  return null
}
