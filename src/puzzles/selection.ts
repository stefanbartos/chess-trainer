// Shared by the app and scripts/build-puzzles.mjs. No imports, so that Node can load it.

/** Lichess theme names. */
export const themes = [
  'mateIn1',
  'mateIn2',
  'mateIn3',
  'fork',
  'pin',
  'skewer',
  'discoveredAttack',
  'hangingPiece',
  'trappedPiece',
  'deflection',
  'backRankMate',
  'smotheredMate',
  'sacrifice',
  'promotion',
] as const
export type Theme = (typeof themes)[number]

/** Puzzles are stored in one file per 100 rating points, named after the lowest rating. */
export const firstBucket = 600
export const lastBucket = 1700
export const perBucket = 850
