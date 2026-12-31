import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import { modes } from '../modes'
import { dueLines, useReviews } from '../openings/useReviews'
import { dueReviews, loadPuzzleProgress } from '../puzzles/progress'

export function Home() {
  const { t } = useTranslation()
  const openings = useReviews()
  const [duePuzzles, setDuePuzzles] = useState(0)

  useEffect(() => {
    let active = true
    void loadPuzzleProgress().then((progress) => {
      if (active) setDuePuzzles(dueReviews(progress, new Date()).length)
    })
    return () => {
      active = false
    }
  }, [])

  const due: Partial<Record<(typeof modes)[number]['id'], number>> = {
    tactics: duePuzzles,
    openings: openings ? dueLines(openings).length : 0,
  }

  return (
    <>
      <PageTitle>{t('home.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('home.intro')}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {modes.map(({ id, icon }) => (
          <li
            key={id}
            className="relative flex gap-4 rounded-xl border border-line bg-surface p-5 hover:border-accent"
          >
            <span aria-hidden="true" className="text-5xl leading-none text-accent">
              {icon}
            </span>
            <div>
              <h2 className="text-xl font-semibold">
                <Link to={`/${id}`} className="after:absolute after:inset-0 after:rounded-xl">
                  {t(`modes.${id}.title`)}
                </Link>
              </h2>
              <p className="mt-1 text-muted">{t(`modes.${id}.description`)}</p>
              {!!due[id] && (
                <p className="mt-2 text-sm font-semibold">{t('home.due', { due: due[id] })}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Link to="/board" className="mt-6 inline-block text-accent underline">
        {t('board.title')}
      </Link>
    </>
  )
}
