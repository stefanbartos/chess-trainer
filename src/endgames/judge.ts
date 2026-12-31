import type { Chess } from 'chessops/chess'
import { makeFen } from 'chessops/fen'
import type { Color } from 'chessops/types'
import { opposite } from 'chessops/util'
import { replay } from '../chess/game'
import type { Score } from './engine'
import type { Endgame } from './endgames'

/** A drawn position counts as held after this many of the user's moves. */
const holdMoves = 15
/** Unless the computer thinks it is better by more than this, in hundredths of a pawn. */
const holdMargin = 150

export type Result =
  | { done: false }
  | { done: true; success: true; reason: 'mate' | 'promoted' | 'pawnWon' | 'drawn' | 'held' }
  | { done: true; success: false; reason: 'gotMated' | 'drawn' | 'losing' }

const heavyPieces = ({ board }: Chess, color: Color) =>
  board.pieces(color, 'queen').size() + board.pieces(color, 'rook').size()

function isDrawn(moves: readonly string[], fen: string, position: Chess): boolean {
  if (position.isStalemate() || position.isInsufficientMaterial() || position.halfmoves >= 100) {
    return true
  }
  const key = (count: number) =>
    makeFen(replay(moves.slice(0, count), fen)!.position.toSetup())
      .split(' ', 4)
      .join(' ')
  const current = key(moves.length)
  let seen = 0
  for (let count = moves.length; count >= 0; count -= 2) if (key(count) === current) seen++
  return seen >= 3
}

/** Decides whether an endgame is over. `score` is the computer's view of its last move. */
export function judge(
  { fen, goal }: Pick<Endgame, 'fen' | 'goal'>,
  moves: readonly string[],
  score: Score | undefined,
): Result {
  const start = replay([], fen)!.position
  const { position } = replay(moves, fen)!
  const user = start.turn
  const usersTurn = position.turn === user
  type Won = Extract<Result, { success: true }>['reason']
  type Lost = Extract<Result, { success: false }>['reason']
  const won = (reason: Won): Result => ({ done: true, success: true, reason })
  const lost = (reason: Lost): Result => ({ done: true, success: false, reason })

  if (position.isCheckmate()) return usersTurn ? lost('gotMated') : won('mate')
  if (isDrawn(moves, fen, position)) return goal === 'draw' ? won('drawn') : lost('drawn')
  // The rest needs the computer's answer first, for example because it can take the new queen.
  if (!usersTurn || !moves.length) return { done: false }

  // A forced mate is certain, so there is no point in playing on.
  if (score?.type === 'mate' && score.value > 0) return lost('losing')

  if (goal === 'promote' && heavyPieces(position, user) > heavyPieces(start, user)) {
    return won('promoted')
  }
  if (goal === 'winPawn' && heavyPieces(position, user) > 0) {
    if (position.board[opposite(user)].size() === 1) return won('pawnWon')
  }
  if (goal === 'draw' && moves.length / 2 >= holdMoves) {
    if (score?.type === 'cp' && score.value <= holdMargin) return won('held')
  }
  return { done: false }
}
