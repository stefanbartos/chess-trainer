import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { replay } from '../chess/game'
import { localizeSan } from '../chess/notation'
import { PageTitle } from '../components/PageTitle'
import type { SavedReview } from '../data/db'
import { isDue } from '../data/reviews'
import type { Language } from '../i18n/language'
import { findOpening, lineKey, lineMoves, lineText, openingText } from '../openings/library'
import type { OpeningLine } from '../openings/openings'
import { useReviews } from '../openings/useReviews'
import { NotFound } from './NotFound'

const formatLine = (line: OpeningLine, language: Language) =>
  replay(lineMoves(line))!
    .sans.map((san, ply) => (ply % 2 ? '' : `${ply / 2 + 1}. `) + localizeSan(san, language))
    .join(' ')

export default function OpeningDetail() {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const opening = findOpening(useParams().opening)
  const reviews = useReviews()
  if (!opening) return <NotFound />

  const text = openingText(language, opening)
  const status = (review: SavedReview | undefined, now: Date) => {
    if (!review) return t('openings.notLearned')
    if (isDue(review, now)) return t('openings.dueToday')
    const date = new Date(review.due).toLocaleDateString(language, { dateStyle: 'long' })
    return t('trainer.nextReview', { date })
  }

  return (
    <>
      <Link to="/openings" className="text-accent underline">
        {t('openings.all')}
      </Link>
      <div className="mt-3">
        <PageTitle>{text.name}</PageTitle>
      </div>
      <p className="mt-3 max-w-prose text-lg">{text.idea}</p>
      <p className="mt-2 text-muted">{t(`openings.youPlay.${opening.side}`)}</p>
      {reviews && (
        <ul className="mt-6 grid gap-4">
          {opening.lines.map((line) => {
            const review = reviews.byLine.get(lineKey(opening, line))
            const action = review ? t('openings.practise') : t('openings.learn')
            const { name } = lineText(language, opening, line)
            return (
              <li key={line.id} className="rounded-xl border border-line bg-surface p-5">
                <h2 className="text-lg font-semibold">{name}</h2>
                <p className="mt-1 text-muted">{formatLine(line, language)}</p>
                <p className="mt-2 text-sm font-semibold">{status(review, reviews.now)}</p>
                <Link
                  to={`/openings/${opening.id}/${line.id}`}
                  aria-label={`${action}: ${name}`}
                  className="mt-3 inline-block rounded-md border border-muted px-3 py-2 hover:border-accent hover:text-accent"
                >
                  {action}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
