import { Chess } from 'chessops/chess'
import { parseFen } from 'chessops/fen'
import { makeSanAndPlay } from 'chessops/san'
import type { Move } from 'chessops/types'
import { parseUci } from 'chessops/util'

export interface Game {
  position: Chess
  /** Moves in English notation, for example "Nf3". */
  sans: string[]
  lastMove?: Move
}

/** Plays UCI moves, by default from the starting position. Returns null if any is illegal. */
export function replay(moves: readonly string[], fen?: string): Game | null {
  const position = fen ? Chess.fromSetup(parseFen(fen).unwrap()).unwrap() : Chess.default()
  const game: Game = { position, sans: [] }
  for (const uci of moves) {
    const move = parseUci(uci)
    if (!move || !game.position.isLegal(move)) return null
    game.sans.push(makeSanAndPlay(game.position, move))
    game.lastMove = move
  }
  return game
}

export type Status =
  | 'whiteWins'
  | 'blackWins'
  | 'stalemate'
  | 'insufficientMaterial'
  | 'whiteInCheck'
  | 'blackInCheck'
  | 'whiteToMove'
  | 'blackToMove'

export function statusOf(position: Chess): Status {
  if (position.isCheckmate()) return position.turn === 'white' ? 'blackWins' : 'whiteWins'
  if (position.isStalemate()) return 'stalemate'
  if (position.isInsufficientMaterial()) return 'insufficientMaterial'
  if (position.isCheck()) return `${position.turn}InCheck`
  return `${position.turn}ToMove`
}
