import type { Color, Move } from 'chessops/types'
import { makeUci, opposite } from 'chessops/util'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { replay, statusOf } from '../chess/game'
import { localizeSan } from '../chess/notation'
import { Board } from '../components/Board'
import { Button } from '../components/Button'
import { MoveInput } from '../components/MoveInput'
import { PageTitle } from '../components/PageTitle'
import { db } from '../data/db'
import type { Language } from '../i18n/language'

export function FreeBoard() {
  const { t, i18n } = useTranslation()
  const [moves, setMoves] = useState<string[] | null>(null) // null while loading
  const [orientation, setOrientation] = useState<Color>('white')
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    let active = true
    db.boards
      .get('free')
      .catch(() => {
        if (active) setSaveFailed(true)
        return undefined
      })
      .then((saved) => {
        if (active) setMoves(saved && replay(saved.moves) ? saved.moves : [])
      })
    return () => {
      active = false
    }
  }, [])

  const update = useCallback((next: string[]) => {
    setMoves(next)
    db.boards.put({ id: 'free', moves: next }).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    )
  }, [])

  const play = useCallback(
    (move: Move) => update([...(moves ?? []), makeUci(move)]),
    [moves, update],
  )
  const game = useMemo(() => replay(moves ?? [])!, [moves])
  const sans = game.sans.map((san) => localizeSan(san, i18n.language as Language))
  const rounds = Array.from({ length: Math.ceil(sans.length / 2) }, (_, i) =>
    sans.slice(i * 2, i * 2 + 2),
  )

  return (
    <>
      <PageTitle>{t('board.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-muted">{t('board.description')}</p>
      {moves && (
        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="w-full max-w-[max(18rem,calc(100dvh-13rem))]">
            <Board
              position={game.position}
              orientation={orientation}
              lastMove={game.lastMove}
              onMove={play}
            />
          </div>
          <div className="space-y-5">
            <p role="status" className="text-lg font-semibold">
              {sans.length > 0 && `${sans.at(-1)} – `}
              {t(`status.${statusOf(game.position)}`)}
            </p>
            <MoveInput position={game.position} onMove={play} />
            <div className="flex flex-wrap gap-2">
              <Button disabled={!moves.length} onClick={() => update(moves.slice(0, -1))}>
                {t('board.undo')}
              </Button>
              <Button disabled={!moves.length} onClick={() => update([])}>
                {t('board.reset')}
              </Button>
              <Button onClick={() => setOrientation(opposite)}>{t('board.flip')}</Button>
            </div>
            {saveFailed && <p role="alert">{t('board.saveFailed')}</p>}
            {rounds.length > 0 && (
              <ol
                aria-label={t('board.moves')}
                className="max-h-64 list-inside list-decimal overflow-y-auto"
              >
                {rounds.map((round, index) => (
                  <li key={index}>{round.join(' ')}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </>
  )
}
