import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import type { Language } from '../i18n/language'
import { lineKey, openingText } from '../openings/library'
import { openings } from '../openings/openings'
import { dueLines, useReviews } from '../openings/useReviews'

export default function Openings() {
  const { t, i18n } = useTranslation()
  const reviews = useReviews()
  const due = reviews ? dueLines(reviews).length : 0

  return (
    <>
      <PageTitle>{t('modes.openings.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('openings.intro')}</p>
      {due > 0 && (
        <p className="mt-6">
          <Link
            to="/openings/review"
            className="inline-block rounded-md bg-accent px-4 py-2 font-semibold text-page"
          >
            {t('openings.reviewDue', { count: due })}
          </Link>
        </p>
      )}
      {(['white', 'black'] as const).map((side) => (
        <section key={side} className="mt-8">
          <h2 className="text-xl font-semibold">{t(`openings.${side}`)}</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {openings
              .filter((opening) => opening.side === side)
              .map((opening) => {
                const learned = opening.lines.filter((line) =>
                  reviews?.byLine.has(lineKey(opening, line)),
                ).length
                const text = openingText(i18n.language as Language, opening)
                return (
                  <li
                    key={opening.id}
                    className="relative rounded-xl border border-line bg-surface p-5 hover:border-accent"
                  >
                    <h3 className="text-lg font-semibold">
                      <Link
                        to={`/openings/${opening.id}`}
                        className="after:absolute after:inset-0 after:rounded-xl"
                      >
                        {text.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-muted">{text.idea}</p>
                    <p className="mt-2 text-sm font-semibold">
                      {t('openings.learned', { learned, total: opening.lines.length })}
                    </p>
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </>
  )
}
