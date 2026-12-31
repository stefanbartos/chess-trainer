import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { LineTrainer } from '../components/LineTrainer'
import { PageTitle } from '../components/PageTitle'
import type { Language } from '../i18n/language'
import { findOpening, lineKey, lineText, openingText } from '../openings/library'
import { useReviews } from '../openings/useReviews'
import { NotFound } from './NotFound'

export default function OpeningLinePage() {
  const { i18n } = useTranslation()
  const language = i18n.language as Language
  const params = useParams()
  const reviews = useReviews()
  const opening = findOpening(params.opening)
  const line = opening?.lines.find(({ id }) => id === params.line)
  if (!opening || !line) return <NotFound />

  const key = lineKey(opening, line)
  const back = (
    <Link to={`/openings/${opening.id}`} className="text-accent underline">
      {openingText(language, opening).name}
    </Link>
  )

  return (
    <>
      {back}
      <div className="mt-3">
        <PageTitle>{lineText(language, opening, line).name}</PageTitle>
      </div>
      {reviews && (
        <LineTrainer
          key={key}
          opening={opening}
          line={line}
          review={reviews.byLine.get(key)}
          next={back}
        />
      )}
    </>
  )
}
