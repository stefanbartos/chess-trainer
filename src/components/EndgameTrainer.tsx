import type { Move } from 'chessops/types'
import { makeUci } from 'chessops/util'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { replay } from '../chess/game'
import { localizeSan } from '../chess/notation'
import { recordActivity } from '../data/activity'
import { db } from '../data/db'
import type { Endgame } from '../endgames/endgames'
import { type Engine, type Score, startEngine } from '../endgames/engine'
import { judge } from '../endgames/judge'
import type { Language } from '../i18n/language'
import { Board } from './Board'
import { BoardLayout } from './BoardLayout'
import { Button } from './Button'
import { MoveInput } from './MoveInput'
import { MoveList } from './MoveList'

interface Props {
  endgame: Endgame
  /** How to play it, in the user's language. */
  idea: string
  /** Shown when the endgame is over. */
  children: ReactNode
}

/** Plays an endgame against Stockfish. Use a `key` per endgame. */
export function EndgameTrainer({ endgame, idea, children }: Props) {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const engine = useRef<Engine>(null)

  // Always an even number of moves, or odd while the computer is thinking.
  const [moves, setMoves] = useState<string[]>([])
  const [score, setScore] = useState<Score>()
  const [engineFailed, setEngineFailed] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const { fen, goal, id } = endgame
  const side = useMemo(() => replay([], fen)!.position.turn, [fen])
  const game = useMemo(() => replay(moves, fen)!, [moves, fen])
  const result = useMemo(() => judge({ fen, goal }, moves, score), [fen, goal, moves, score])
  const usersTurn = !result.done && game.position.turn === side
  const enginesTurn = !result.done && !usersTurn
  const succeeded = result.done && result.success

  useEffect(
    () => () => {
      engine.current?.stop()
      engine.current = null
    },
    [],
  )

  useEffect(() => {
    if (!enginesTurn || engineFailed) return
    let active = true
    engine.current ??= startEngine()
    engine.current.reply(fen, moves).then(
      (reply) => {
        if (!active) return
        setScore(reply.score)
        setMoves([...moves, reply.uci])
      },
      () => {
        if (!active) return
        engine.current?.stop()
        engine.current = null
        setEngineFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [enginesTurn, engineFailed, fen, moves])

  useEffect(() => {
    if (!succeeded) return
    recordActivity()
    db.endgames.put({ id, completedAt: Date.now() }).catch(() => setSaveFailed(true))
  }, [succeeded, id])

  const onMove = useCallback(
    (move: Move) => {
      if (!usersTurn) return false
      setMoves([...moves, makeUci(move)])
      return true
    },
    [usersTurn, moves],
  )

  /** Goes back to the user's previous turn. The old score no longer applies. */
  function undo() {
    setMoves(moves.slice(0, moves.length % 2 ? -1 : -2))
    setScore(undefined)
  }

  const message = () => {
    if (result.done) {
      return result.success
        ? t(`endgames.result.success.${result.reason}`)
        : t(`endgames.result.failure.${result.reason}`)
    }
    return usersTurn ? t('trainer.yourMove') : t('endgames.thinking')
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
        />
      }
    >
      <p>
        <strong>{t(`endgames.goal.${goal}`)}</strong>{' '}
        {side === 'white' ? t('openings.youPlay.white') : t('openings.youPlay.black')}
      </p>
      <p>{idea}</p>
      <p role="status" className="text-lg font-semibold">
        {message()}
      </p>
      {engineFailed && (
        <div role="alert" className="space-y-3">
          <p>{t('endgames.engineFailed')}</p>
          <Button onClick={() => setEngineFailed(false)}>{t('tactics.retry')}</Button>
        </div>
      )}
      {saveFailed && <p role="alert">{t('trainer.saveFailed')}</p>}
      {!result.done && <MoveInput position={game.position} onMove={onMove} disabled={!usersTurn} />}
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={!moves.length || enginesTurn} onClick={undo}>
          {t('board.undo')}
        </Button>
        <Button
          disabled={!moves.length || enginesTurn}
          onClick={() => {
            setMoves([])
            setScore(undefined)
          }}
        >
          {t('board.reset')}
        </Button>
      </div>
      {succeeded && children}
      <MoveList
        sans={game.sans.map((san) => localizeSan(san, language))}
        blackStarts={side === 'black'}
      />
    </BoardLayout>
  )
}
