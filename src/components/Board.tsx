import '@lichess-org/chessground/assets/chessground.base.css'
import '@lichess-org/chessground/assets/chessground.brown.css'
import '@lichess-org/chessground/assets/chessground.cburnett.css'
import { Chessground } from '@lichess-org/chessground'
import type { Api } from '@lichess-org/chessground/api'
import { type Chess, normalizeMove } from 'chessops/chess'
import { chessgroundDests, chessgroundMove } from 'chessops/compat'
import { makeFen } from 'chessops/fen'
import type { Color, Move, NormalMove } from 'chessops/types'
import { makeSquare, parseUci } from 'chessops/util'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { Modal } from './Modal'

const promotions = ['queen', 'rook', 'bishop', 'knight'] as const
const roles = ['king', ...promotions, 'pawn'] as const

interface Props {
  position: Chess
  orientation: Color
  lastMove?: Move
  /** Called with legal moves only. */
  onMove: (move: Move) => void
}

/** Board for mouse and touch. Pair it with MoveInput so it also works from the keyboard. */
export function Board({ position, orientation, lastMove, onMove }: Props) {
  const { t } = useTranslation()
  const element = useRef<HTMLDivElement>(null)
  const board = useRef<Api>(null)
  const [promoting, setPromoting] = useState<NormalMove | null>(null)

  /** Makes the board show the real position, also after a cancelled promotion. */
  const sync = useCallback(() => {
    board.current?.set({
      fen: makeFen(position.toSetup()),
      orientation,
      turnColor: position.turn,
      check: position.isCheck(),
      lastMove: lastMove ? chessgroundMove(lastMove) : [],
      movable: {
        free: false,
        color: position.turn,
        dests: chessgroundDests(position),
        events: {
          after: (from, to) => {
            const move = parseUci(from + to) as NormalMove
            if (position.isLegal({ ...move, promotion: 'queen' })) setPromoting(move)
            else onMove(normalizeMove(position, move))
          },
        },
      },
    })
  }, [position, orientation, lastMove, onMove])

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

  useEffect(sync, [sync])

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
            if (promotion) onMove({ ...promoting, promotion })
            else sync()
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
