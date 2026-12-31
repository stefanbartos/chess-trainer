import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '../components/Button'
import { PageTitle } from '../components/PageTitle'
import { PuzzleFacts } from '../components/PuzzleFacts'
import { PuzzleSolver } from '../components/PuzzleSolver'
import {
  dueReviews,
  loadPuzzleProgress,
  type PuzzleProgress,
  saveAttempt,
} from '../puzzles/progress'
import { pickPuzzle, type Puzzle } from '../puzzles/puzzles'
import { ratingAfter } from '../puzzles/rating'
import { type Theme, themes } from '../puzzles/selection'
import { readSetting, writeSetting } from '../storage'

const THEME_KEY = 'puzzle-theme'
const parseTheme = (value: string | null) => themes.find((theme) => theme === value) ?? null

export default function Tactics() {
  const { t } = useTranslation()
  const [progress, setProgress] = useState<PuzzleProgress | null>(null)

  useEffect(() => {
    let active = true
    void loadPuzzleProgress().then((loaded) => {
      if (active) setProgress(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageTitle>{t('modes.tactics.title')}</PageTitle>
      {progress && <Training initial={progress} />}
    </>
  )
}

function Training({ initial }: { initial: PuzzleProgress }) {
  const { t } = useTranslation()
  const [due] = useState(() => dueReviews(initial, new Date()).length)
  const [attempts, setAttempts] = useState(initial.attempts)
  const [theme, setTheme] = useState(() => parseTheme(readSetting(THEME_KEY)))
  // `number` counts the requests, so that every one gives a new puzzle.
  const [request, setRequest] = useState({ number: 0, theme, attempts })
  const [state, setState] = useState<{ number: number; puzzle: Puzzle | null | 'failed' }>()
  const [change, setChange] = useState<number | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  const rating = ratingAfter(attempts)
  const puzzle = state?.number === request.number ? state.puzzle : undefined

  useEffect(() => {
    let active = true
    pickPuzzle({
      rating: ratingAfter(request.attempts),
      theme: request.theme,
      seen: new Set(request.attempts.map(({ id }) => id)),
    })
      .catch(() => 'failed' as const)
      .then((picked) => {
        if (active) setState({ number: request.number, puzzle: picked })
      })
    return () => {
      active = false
    }
  }, [request])

  function next(nextTheme: Theme | null = theme) {
    setChange(null)
    setRequest({ number: request.number + 1, theme: nextTheme, attempts })
  }

  function finish(solved: Puzzle, mistakes: number) {
    const now = new Date()
    const after = [
      ...attempts,
      { id: solved.id, puzzleRating: solved.rating, solved: mistakes === 0, at: now.getTime() },
    ]
    setAttempts(after)
    setChange(ratingAfter(after) - rating)
    saveAttempt(solved, mistakes, now).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    )
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p>
          {t('tactics.rating')} <strong>{rating}</strong>
        </p>
        <label className="flex items-center gap-2">
          {t('tactics.theme')}
          <select
            value={theme ?? ''}
            onChange={(event) => {
              const picked = parseTheme(event.target.value)
              setTheme(picked)
              writeSetting(THEME_KEY, picked)
              next(picked)
            }}
            className="rounded-md border border-muted bg-surface px-2 py-1.5"
          >
            <option value="">{t('tactics.allThemes')}</option>
            {themes.map((id) => (
              <option key={id} value={id}>
                {t(`themes.${id}`)}
              </option>
            ))}
          </select>
        </label>
        {due > 0 && (
          <Link
            to="/tactics/review"
            className="rounded-md bg-accent px-4 py-2 font-semibold text-page"
          >
            {t('tactics.reviewDue', { count: due })}
          </Link>
        )}
      </div>
      {puzzle === null && <p className="mt-6 text-lg">{t('tactics.noneLeft')}</p>}
      {puzzle === 'failed' && (
        <div role="alert" className="mt-6 space-y-3">
          <p>{t('tactics.loadFailed')}</p>
          <Button onClick={() => next()}>{t('tactics.retry')}</Button>
        </div>
      )}
      {puzzle && puzzle !== 'failed' && (
        <PuzzleSolver
          key={request.number}
          puzzle={puzzle}
          takeFocus={change === null && attempts.length > initial.attempts.length}
          onFinish={(mistakes) => finish(puzzle, mistakes)}
        >
          {change !== null && (
            <p>
              {t('tactics.newRating', {
                rating,
                change: change < 0 ? `−${-change}` : `+${change}`,
              })}
              {change < 0 && ` ${t('tactics.willReturn')}`}
            </p>
          )}
          {saveFailed && <p role="alert">{t('trainer.saveFailed')}</p>}
          <Button onClick={() => next()}>{t('tactics.next')}</Button>
          <PuzzleFacts puzzle={puzzle} />
        </PuzzleSolver>
      )}
    </>
  )
}
