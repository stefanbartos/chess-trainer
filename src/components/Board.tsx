import '@lichess-org/chessground/assets/chessground.base.css'
import '@lichess-org/chessground/assets/chessground.brown.css'
import '@lichess-org/chessground/assets/chessground.cburnett.css'
import './Board.css'
import { Chessground } from '@lichess-org/chessground'
import type { Api } from '@lichess-org/chessground/api'
import { type Chess, normalizeMove } from 'chessops/chess'
import { chessgroundDests, chessgroundMove } from 'chessops/compat'
import { makeFen } from 'chessops/fen'
import type { Color, Move, NormalMove, Square } from 'chessops/types'
import { makeSquare, parseUci } from 'chessops/util'
import { useEffect, useReducer, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { Modal } from './Modal'

const promotions = ['queen', 'rook', 'bishop', 'knight'] as const
const roles = ['king', ...promotions, 'pawn'] as const

interface Props {
  position: Chess
  orientation: Color
  lastMove?: Move
  /** Called with legal moves only. Return false to refuse the move and put the piece back. */
  onMove: (move: Move) => boolean | void
  /** Set to false to stop the user from moving. */
  movable?: boolean
  /** Move to point out with an arrow, or a square to circle. */
  hint?: Move | Square
}

/** Board for mouse and touch. Pair it with MoveInput so it also works from the keyboard. */
export function Board({ position, orientation, lastMove, onMove, movable = true, hint }: Props) {
  const { t } = useTranslation()
  const element = useRef<HTMLDivElement>(null)
  const board = useRef<Api>(null)
  // The library has already moved the piece when we refuse a move, so set the position again.
  const [resyncs, resync] = useReducer((count: number) => count + 1, 0)
  const [promoting, setPromoting] = useState<NormalMove | null>(null)

  useEffect(() => {
    const api = Chessground(element.current!, {
      animation: { enabled: !matchMedia('(prefers-reduced-motion: reduce)').matches },
      premovable: { enabled: false },
      drawable: { enabled: false },
    })
    board.current = api
    return () => {
      api.destroy()
      board.current = null
    }
  }, [])

  useEffect(() => {
    const [from, to] =
      typeof hint === 'number' ? [makeSquare(hint)] : hint ? chessgroundMove(hint) : []
    board.current?.set({
      fen: makeFen(position.toSetup()),
      orientation,
      turnColor: position.turn,
      check: position.isCheck(),
      lastMove: lastMove ? chessgroundMove(lastMove) : [],
      movable: {
        free: false,
        color: movable ? position.turn : undefined,
        dests: chessgroundDests(position),
        events: {
          after: (from, to) => {
            const move = parseUci(from + to) as NormalMove
            if (position.isLegal({ ...move, promotion: 'queen' })) setPromoting(move)
            else if (onMove(normalizeMove(position, move)) === false) resync()
          },
        },
      },
      drawable: { autoShapes: from ? [{ orig: from, dest: to, brush: 'green' }] : [] },
    })
  }, [position, orientation, lastMove, onMove, movable, hint, resyncs])

  const describe = (color: Color) =>
    roles
      .flatMap((role) =>
        [...position.board.pieces(color, role)].map(
          (square) => `${t(`pieces.${role}`)} ${makeSquare(square)}`,
        ),
      )
      .join(', ')

  return (
    <>
      <div
        role="img"
        aria-label={`${t('board.white')}: ${describe('white')}. ${t('board.black')}: ${describe('black')}.`}
      >
        <div ref={element} className="aspect-square w-full" />
      </div>
      {promoting && (
        <Modal
          title={t('board.promote')}
          onClose={(value) => {
            const promotion = promotions.find((role) => role === value)
            setPromoting(null)
            if (!promotion || onMove({ ...promoting, promotion }) === false) resync()
          }}
        >
          <div className="mt-4 grid grid-cols-2 gap-2">
            {promotions.map((role) => (
              <Button key={role} type="submit" value={role}>
                {t(`pieces.${role}`)}
              </Button>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}
