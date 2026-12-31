import type { Move } from 'chessops/types'
import { makeUci, parseUci } from 'chessops/util'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { replay } from '../chess/game'
import { localizeSan } from '../chess/notation'
import { recordActivity } from '../data/activity'
import type { Language } from '../i18n/language'
import type { Puzzle } from '../puzzles/puzzles'
import { Board } from './Board'
import { BoardLayout } from './BoardLayout'
import { Button } from './Button'
import { MoveInput } from './MoveInput'
import { MoveList } from './MoveList'

const REPLY_DELAY = 500

interface Props {
  puzzle: Puzzle
  /** Move focus here, because the button that led to this puzzle is gone. */
  takeFocus: boolean
  /** Called once, when the puzzle is finished. Hints count as mistakes. */
  onFinish: (mistakes: number) => void
  /** Shown when the puzzle is finished. */
  children: ReactNode
}

/** Use a `key` per puzzle. */
export function PuzzleSolver({ puzzle, takeFocus, onFinish, children }: Props) {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const status = useRef<HTMLParagraphElement>(null)

  // What was played, which can differ from the solution only by another checkmate.
  const [moves, setMoves] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [help, setHelp] = useState<'none' | 'piece' | 'move'>('none')

  const start = useMemo(() => replay([], puzzle.fen)!, [puzzle])
  const game = useMemo(() => replay(moves, puzzle.fen)!, [moves, puzzle])
  const side = start.position.turn === 'white' ? 'black' : 'white'
  const finished = moves.length === puzzle.moves.length || game.position.isCheckmate()
  const usersTurn = !finished && moves.length % 2 === 1
  const expected = finished ? undefined : puzzle.moves[moves.length]

  useEffect(() => {
    if (takeFocus) status.current?.focus({ preventScroll: true })
  }, [takeFocus])

  useEffect(() => {
    if (finished || usersTurn) return
    const timer = setTimeout(() => setMoves([...moves, expected!]), REPLY_DELAY)
    return () => clearTimeout(timer)
  }, [finished, usersTurn, moves, expected])

  function onMove(move: Move): boolean {
    if (!usersTurn) return false
    const uci = makeUci(move)
    const mates = replay([...moves, uci], puzzle.fen)!.position.isCheckmate()
    if (uci !== expected && !mates) {
      setWrong(true)
      setMistakes(mistakes + 1)
      return false
    }
    setWrong(false)
    setHelp('none')
    setMoves([...moves, uci])
    if (mates || moves.length + 1 === puzzle.moves.length) {
      recordActivity()
      onFinish(mistakes)
    }
    return true
  }

  const hint = usersTurn && help !== 'none' ? parseUci(expected!) : undefined

  const message = () => {
    if (finished) return mistakes ? t('puzzle.solvedWithHelp') : t('puzzle.solved')
    if (wrong) return t('puzzle.wrong')
    if (moves.length > 1) return t('puzzle.keepGoing')
    return t(`puzzle.find.${side}`)
  }

  return (
    <BoardLayout
      board={
        <Board
          position={game.position}
          orientation={side}
          lastMove={game.lastMove}
          onMove={onMove}
          movable={usersTurn}
          hint={hint && (help === 'move' ? hint : 'from' in hint ? hint.from : undefined)}
        />
      }
    >
      <p ref={status} tabIndex={-1} role="status" className="text-lg font-semibold outline-none">
        {message()}
      </p>
      {finished ? (
        children
      ) : (
        <>
          <MoveInput position={game.position} onMove={onMove} disabled={!usersTurn} />
          <div>
            <Button
              disabled={!usersTurn || help === 'move'}
              onClick={() => {
                setHelp(help === 'none' ? 'piece' : 'move')
                setMistakes(mistakes + 1)
              }}
            >
              {help === 'none' ? t('puzzle.showPiece') : t('puzzle.showMove')}
            </Button>
            <p className="mt-1 text-sm text-muted">{t('puzzle.hintNote')}</p>
          </div>
        </>
      )}
      <MoveList
        sans={game.sans.map((san) => localizeSan(san, language))}
        blackStarts={start.position.turn === 'black'}
        firstNumber={start.position.fullmoves}
      />
    </BoardLayout>
  )
}
