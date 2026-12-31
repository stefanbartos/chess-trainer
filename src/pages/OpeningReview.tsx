import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '../components/Button'
import { LineTrainer } from '../components/LineTrainer'
import { PageTitle } from '../components/PageTitle'
import type { Language } from '../i18n/language'
import { lineText, openingText } from '../openings/library'
import { dueLines, type Reviews, useReviews } from '../openings/useReviews'

export default function OpeningReview() {
  const { t } = useTranslation()
  const reviews = useReviews()

  return (
    <>
      <PageTitle>{t('openings.reviewTitle')}</PageTitle>
      {reviews && <Queue reviews={reviews} />}
    </>
  )
}

function Queue({ reviews }: { reviews: Reviews }) {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const [queue] = useState(() => dueLines(reviews))
  const [index, setIndex] = useState(0)
  const current = queue[index]
  const back = (
    <Link to="/openings" className="text-accent underline">
      {t('openings.all')}
    </Link>
  )

  if (!current) {
    return (
      <>
        <p className="mt-4 text-lg">{t('openings.nothingDue')}</p>
        <p className="mt-4">{back}</p>
      </>
    )
  }

  const { opening, line, key, review } = current
  return (
    <>
      <h2 className="mt-3 text-xl font-semibold">
        {openingText(language, opening).name}: {lineText(language, opening, line).name}
      </h2>
      <p className="mt-1 text-muted">
        {t('openings.position', { index: index + 1, total: queue.length })}
      </p>
      <LineTrainer
        key={key}
        opening={opening}
        line={line}
        review={review}
        next={
          index + 1 < queue.length ? (
            <Button onClick={() => setIndex(index + 1)}>{t('openings.nextLine')}</Button>
          ) : (
            back
          )
        }
      />
    </>
  )
}
