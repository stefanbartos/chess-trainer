import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '../components/Button'
import { PageTitle } from '../components/PageTitle'
import { PuzzleFacts } from '../components/PuzzleFacts'
import { PuzzleSolver } from '../components/PuzzleSolver'
import type { SavedReview } from '../data/db'
import type { Language } from '../i18n/language'
import { loadDuePuzzles, loadPuzzleProgress, planReview, saveReview } from '../puzzles/progress'
import type { Puzzle } from '../puzzles/puzzles'

type Queue = { puzzle: Puzzle; review: SavedReview }[]

export default function TacticsReview() {
  const { t } = useTranslation()
  const [queue, setQueue] = useState<Queue | 'failed' | null>(null)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let active = true
    loadPuzzleProgress()
      .then((progress) => loadDuePuzzles(progress, new Date()))
      .catch(() => 'failed' as const)
      .then((loaded) => {
        if (active) setQueue(loaded)
      })
    return () => {
      active = false
    }
  }, [tries])

  return (
    <>
      <PageTitle>{t('tactics.reviewTitle')}</PageTitle>
      {queue === 'failed' && (
        <div role="alert" className="mt-6 space-y-3">
          <p>{t('tactics.loadFailed')}</p>
          <Button onClick={() => setTries(tries + 1)}>{t('tactics.retry')}</Button>
        </div>
      )}
      {queue && queue !== 'failed' && <ReviewQueue queue={queue} />}
    </>
  )
}

function ReviewQueue({ queue }: { queue: Queue }) {
  const { t, i18n } = useTranslation()
  const [index, setIndex] = useState(0)
  const [next, setNext] = useState<SavedReview | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const current = queue[index]
  const back = (
    <Link to="/tactics" className="text-accent underline">
      {t('tactics.newPuzzles')}
    </Link>
  )

  if (!current) {
    return (
      <>
        <p className="mt-4 text-lg">{t('tactics.nothingDue')}</p>
        <p className="mt-4">{back}</p>
      </>
    )
  }

  const { puzzle, review } = current
  return (
    <>
      <p className="mt-2 text-muted">
        {t('tactics.position', { index: index + 1, total: queue.length })}
      </p>
      <PuzzleSolver
        key={puzzle.id}
        puzzle={puzzle}
        takeFocus={index > 0}
        onFinish={(mistakes) => {
          const planned = planReview(review, mistakes, new Date())
          setNext(planned)
          saveReview(planned, puzzle.id).then(
            () => setSaveFailed(false),
            () => setSaveFailed(true),
          )
        }}
      >
        <p>
          {next
            ? t('trainer.nextReview', {
                date: new Date(next.due).toLocaleDateString(i18n.language as Language, {
                  dateStyle: 'long',
                }),
              })
            : t('tactics.learned')}
        </p>
        {saveFailed && <p role="alert">{t('trainer.saveFailed')}</p>}
        {index + 1 < queue.length ? (
          <Button onClick={() => setIndex(index + 1)}>{t('tactics.next')}</Button>
        ) : (
          back
        )}
        <PuzzleFacts puzzle={puzzle} />
      </PuzzleSolver>
    </>
  )
}
