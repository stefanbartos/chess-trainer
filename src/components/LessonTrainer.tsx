import type { Move } from 'chessops/types'
import { makeUci, parseUci } from 'chessops/util'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { replay, sanToUci } from '../chess/game'
import { recordActivity } from '../data/activity'
import { db } from '../data/db'
import type { Language } from '../i18n/language'
import { isRight } from '../lessons/check'
import type { Lesson } from '../lessons/lessons'
import { lessonText } from '../lessons/library'
import { Board } from './Board'
import { BoardLayout } from './BoardLayout'
import { Button } from './Button'
import { MoveInput } from './MoveInput'

const REPLY_DELAY = 700
const MISTAKES_BEFORE_ANSWER = 2

interface Props {
  lesson: Lesson
  /** Shown when the whole lesson is finished. */
  children: ReactNode
}

/** Use a `key` per lesson. */
export function LessonTrainer({ lesson, children }: Props) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [saveFailed, setSaveFailed] = useState(false)
  const isLast = index + 1 === lesson.steps.length

  function finishStep() {
    if (!isLast) return
    recordActivity()
    db.lessons.put({ id: lesson.id, completedAt: Date.now() }).catch(() => setSaveFailed(true))
  }

  return (
    <>
      <p className="mt-2 text-muted">
        {t('lessons.step', { index: index + 1, total: lesson.steps.length })}
      </p>
      <LessonStep key={index} lesson={lesson} index={index} onFinish={finishStep}>
        {saveFailed && <p role="alert">{t('trainer.saveFailed')}</p>}
        {isLast ? (
          <>
            <p className="font-semibold">{t('lessons.finished')}</p>
            {children}
          </>
        ) : (
          <Button onClick={() => setIndex(index + 1)}>{t('lessons.continue')}</Button>
        )}
      </LessonStep>
    </>
  )
}

interface StepProps {
  lesson: Lesson
  index: number
  onFinish: () => void
  children: ReactNode
}

function LessonStep({ lesson, index, onFinish, children }: StepProps) {
  const { t, i18n } = useTranslation()
  const task = useRef<HTMLParagraphElement>(null)
  const step = lesson.steps[index]!
  const text = lessonText(i18n.language as Language, lesson).steps[index]!
  const solution = useMemo(() => sanToUci(step.moves, step.fen), [step])

  const [moves, setMoves] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0) // at the current move

  const game = useMemo(() => replay(moves, step.fen)!, [moves, step])
  const finished = moves.length === solution.length
  const usersTurn = !finished && moves.length % 2 === 0

  // The button that led to this step is gone, so move focus to the new task.
  useEffect(() => {
    if (index > 0) task.current?.focus({ preventScroll: true })
  }, [index])

  useEffect(() => {
    if (finished || usersTurn) return
    const timer = setTimeout(() => setMoves([...moves, solution[moves.length]!]), REPLY_DELAY)
    return () => clearTimeout(timer)
  }, [finished, usersTurn, moves, solution])

  function onMove(move: Move): boolean {
    if (!usersTurn) return false
    const uci = makeUci(move)
    if (!isRight(step, solution, moves, uci)) {
      setMistakes(mistakes + 1)
      return false
    }
    setMistakes(0)
    setMoves([...moves, uci])
    if (moves.length + 1 === solution.length) onFinish()
    return true
  }

  const answer = usersTurn ? parseUci(solution[moves.length]!) : undefined
  const hint = () => {
    if (mistakes >= MISTAKES_BEFORE_ANSWER) return answer
    return step.showTarget ? answer?.to : undefined
  }

  const status = () => {
    if (finished) return `${t('lessons.right')} ${text.done}`
    if (mistakes >= MISTAKES_BEFORE_ANSWER) return t('lessons.followArrow')
    if (mistakes) return t('lessons.wrong')
    return moves.length ? t('puzzle.keepGoing') : ''
  }

  return (
    <BoardLayout
      board={
        <Board
          position={game.position}
          orientation="white"
          lastMove={game.lastMove}
          onMove={onMove}
          movable={usersTurn}
          hint={hint()}
        />
      }
    >
      <p ref={task} tabIndex={-1} className="text-lg outline-none">
        {text.task}
      </p>
      <p role="status" className="font-semibold">
        {status()}
      </p>
      {finished ? (
        children
      ) : (
        <MoveInput position={game.position} onMove={onMove} disabled={!usersTurn} />
      )}
    </BoardLayout>
  )
}
