import type { Color, Move } from 'chessops/types'
import { makeUci, opposite } from 'chessops/util'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { replay, statusOf } from '../chess/game'
import { localizeSan } from '../chess/notation'
import { Board } from '../components/Board'
import { BoardLayout } from '../components/BoardLayout'
import { Button } from '../components/Button'
import { MoveInput } from '../components/MoveInput'
import { MoveList } from '../components/MoveList'
import { PageTitle } from '../components/PageTitle'
import { db } from '../data/db'
import type { Language } from '../i18n/language'

export default function FreeBoard() {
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
  return (
    <>
      <PageTitle>{t('board.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-muted">{t('board.description')}</p>
      {moves && (
        <BoardLayout
          board={
            <Board
              position={game.position}
              orientation={orientation}
              lastMove={game.lastMove}
              onMove={play}
            />
          }
        >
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
          <MoveList sans={sans} />
        </BoardLayout>
      )}
    </>
  )
}
