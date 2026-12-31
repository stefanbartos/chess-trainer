/**
 * - mate: give checkmate
 * - promote: get a new queen (or rook) that is not taken at once
 * - winPawn: leave the other side with a bare king and keep the queen or rook
 * - draw: reach a draw, or hold the position for a while
 */
export type Goal = 'mate' | 'promote' | 'winPawn' | 'draw'

export interface Endgame {
  id: string
  group: 'mates' | 'pawns' | 'pieces'
  goal: Goal
  /** The user plays the side to move. */
  fen: string
}

// Names and explanations are in texts.en.json and texts.sk.json.
// Every position was checked in the Lichess tablebase: the goal can be reached.
// Ids are saved in the user's progress, so do not rename them.
export const endgames: Endgame[] = [
  { id: 'two-rooks', group: 'mates', goal: 'mate', fen: '8/8/8/3k4/8/8/8/R3K2R w - - 0 1' },
  { id: 'queen', group: 'mates', goal: 'mate', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1' },
  { id: 'rook', group: 'mates', goal: 'mate', fen: '8/8/8/3k4/8/8/8/4K2R w - - 0 1' },
  { id: 'two-bishops', group: 'mates', goal: 'mate', fen: '8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1' },
  { id: 'square', group: 'pawns', goal: 'promote', fen: '8/8/8/8/P5k1/8/8/7K w - - 0 1' },
  { id: 'key-squares', group: 'pawns', goal: 'promote', fen: '8/4k3/8/8/4K3/8/4P3/8 w - - 0 1' },
  { id: 'opposition', group: 'pawns', goal: 'draw', fen: '8/8/4k3/8/4PK2/8/8/8 b - - 0 1' },
  { id: 'rook-pawn', group: 'pawns', goal: 'draw', fen: '8/8/8/1k6/8/P7/1K6/8 b - - 0 1' },
  {
    id: 'outside-pawn',
    group: 'pawns',
    goal: 'promote',
    fen: '8/8/4kp2/8/P3KP2/8/8/8 w - - 0 1',
  },
  { id: 'wrong-bishop', group: 'pieces', goal: 'draw', fen: '8/6k1/8/5K1P/8/3B4/8/8 b - - 0 1' },
  { id: 'rook-vs-pawn', group: 'pieces', goal: 'winPawn', fen: '8/8/8/8/3k4/3p4/8/K6R w - - 0 1' },
  { id: 'lucena', group: 'pieces', goal: 'promote', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1' },
  { id: 'philidor', group: 'pieces', goal: 'draw', fen: '4k3/7R/8/3KP3/8/r7/8/8 b - - 0 1' },
  {
    id: 'queen-vs-pawn',
    group: 'pieces',
    goal: 'winPawn',
    fen: '3Q3K/8/8/8/8/8/4p3/4k3 w - - 0 1',
  },
  {
    id: 'queen-vs-bishop-pawn',
    group: 'pieces',
    goal: 'draw',
    fen: '6K1/8/8/8/8/1k6/2p5/4Q3 b - - 0 1',
  },
]
