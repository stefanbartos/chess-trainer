import type { Move } from 'chessops/types'
import { makeUci, parseUci } from 'chessops/util'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { replay } from '../chess/game'
import { localizeSan } from '../chess/notation'
import { recordActivity } from '../data/activity'
import { db, type SavedReview } from '../data/db'
import { isDue, schedule } from '../data/reviews'
import type { Language } from '../i18n/language'
import { isUsersPly, lineKey, lineMoves, lineText } from '../openings/library'
import type { Opening, OpeningLine } from '../openings/openings'
import { Board } from './Board'
import { BoardLayout } from './BoardLayout'
import { Button } from './Button'
import { MoveInput } from './MoveInput'
import { MoveList } from './MoveList'

const REPLY_DELAY = 500
const MISTAKES_BEFORE_ANSWER = 2

interface Props {
  opening: Opening
  line: OpeningLine
  /** Undefined for a line the user has not learned yet. */
  review: SavedReview | undefined
  /** Links shown when the line is finished. */
  next: ReactNode
}

/** Shows a new line move by move, then asks for it from memory. Use a `key` per line. */
export function LineTrainer({ opening, line, review, next }: Props) {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const moves = useMemo(() => lineMoves(line), [line])

  const [phase, setPhase] = useState<'learn' | 'recall'>(review ? 'recall' : 'learn')
  const [ply, setPly] = useState(0)
  const [mistakes, setMistakes] = useState(0) // in the whole line
  const [attempts, setAttempts] = useState(0) // wrong tries at the current move
  const [saved, setSaved] = useState(review)
  const [saveFailed, setSaveFailed] = useState(false)

  const game = useMemo(() => replay(moves.slice(0, ply))!, [moves, ply])
  const allSans = useMemo(
    () => replay(moves)!.sans.map((san) => localizeSan(san, language)),
    [moves, language],
  )

  const finished = ply === moves.length
  const usersTurn = !finished && isUsersPly(ply, opening.side)
  const showAnswer = usersTurn && (phase === 'learn' || attempts >= MISTAKES_BEFORE_ANSWER)

  useEffect(() => {
    if (finished || usersTurn) return
    const timer = setTimeout(() => setPly(ply + 1), REPLY_DELAY)
    return () => clearTimeout(timer)
  }, [finished, usersTurn, ply])

  function restart() {
    setPhase('recall')
    setPly(0)
    setMistakes(0)
    setAttempts(0)
  }

  function finish(finalMistakes: number) {
    recordActivity()
    const now = new Date()
    // Extra practice before the line is due does not change the schedule.
    if (saved && !isDue(saved, now)) return
    const result = schedule(lineKey(opening, line), saved, finalMistakes, now)
    setSaved(result)
    db.openingReviews.put(result).catch(() => setSaveFailed(true))
  }

  function onMove(move: Move): boolean {
    if (!usersTurn) return false
    if (makeUci(move) !== moves[ply]) {
      setAttempts(attempts + 1)
      if (phase === 'recall') setMistakes(mistakes + 1)
      return false
    }
    setAttempts(0)
    setPly(ply + 1)
    if (ply + 1 === moves.length && phase === 'recall') finish(mistakes)
    return true
  }

  const message = () => {
    if (finished) {
      if (phase === 'learn') return t('trainer.learned')
      return mistakes ? t('trainer.doneWithMistakes', { count: mistakes }) : t('trainer.perfect')
    }
    if (!usersTurn) return t('trainer.opponent')
    const answer = t('trainer.playMove', { move: allSans[ply] })
    if (showAnswer) return attempts ? `${t('trainer.wrong')} ${answer}` : answer
    return attempts ? `${t('trainer.wrong')} ${t('trainer.tryAgain')}` : t('trainer.yourMove')
  }

  return (
    <BoardLayout
      board={
        <Board
          position={game.position}
          orientation={opening.side}
          lastMove={game.lastMove}
          onMove={onMove}
          movable={usersTurn}
          hint={showAnswer ? parseUci(moves[ply]!) : undefined}
        />
      }
    >
      <p className="text-sm text-muted">
        {phase === 'learn' ? t('trainer.phaseLearn') : t('trainer.phaseRecall')}
      </p>
      <p role="status" className="text-lg font-semibold">
        {message()}
      </p>
      {!finished && <MoveInput position={game.position} onMove={onMove} disabled={!usersTurn} />}
      {finished && (
        <>
          <p>{lineText(language, opening, line).idea}</p>
          {phase === 'recall' && saved && (
            <p className="text-muted">
              {t('trainer.nextReview', {
                date: new Date(saved.due).toLocaleDateString(language, { dateStyle: 'long' }),
              })}
            </p>
          )}
          {saveFailed && <p role="alert">{t('trainer.saveFailed')}</p>}
          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={restart}>
              {phase === 'learn' ? t('trainer.startRecall') : t('trainer.again')}
            </Button>
            {phase === 'recall' && next}
          </div>
        </>
      )}
      <MoveList sans={allSans.slice(0, ply)} />
    </BoardLayout>
  )
}
