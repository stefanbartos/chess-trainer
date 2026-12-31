import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import type { HomeSummary } from '../data/homeSummary'
import { modes } from '../modes'

export function Home() {
  const { t } = useTranslation()
  const [summary, setSummary] = useState<HomeSummary | null>(null)

  useEffect(() => {
    let active = true
    import('../data/homeSummary')
      .then(({ loadHomeSummary }) => loadHomeSummary(new Date()))
      .then(
        (loaded) => {
          if (active) setSummary(loaded)
        },
        () => {}, // storage is blocked, so there is nothing to show
      )
    return () => {
      active = false
    }
  }, [])

  const due: Partial<Record<(typeof modes)[number]['id'], number>> = summary?.due ?? {}

  return (
    <>
      <PageTitle>{t('home.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('home.intro')}</p>
      {summary && (summary.streak > 0 || summary.rating !== null) && (
        <p className="mt-4 flex flex-wrap gap-x-6 font-semibold">
          {summary.streak > 0 && <span>{t('home.streak', { count: summary.streak })}</span>}
          {summary.rating !== null && <span>{t('home.rating', { rating: summary.rating })}</span>}
        </p>
      )}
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
