import { useTranslation } from 'react-i18next'
import type { Puzzle } from '../puzzles/puzzles'

/** What to tell about a puzzle once it is finished. */
export function PuzzleFacts({ puzzle }: { puzzle: Puzzle }) {
  const { t } = useTranslation()
  return (
    <div className="text-muted">
      <p>
        {t('puzzle.themes', { themes: puzzle.themes.map((id) => t(`themes.${id}`)).join(', ') })}
      </p>
      <p>{t('puzzle.difficulty', { rating: puzzle.rating })}</p>
      <a
        href={`https://lichess.org/training/${puzzle.id}`}
        target="_blank"
        rel="noreferrer"
        className="text-accent underline"
      >
        {t('puzzle.lichess')}
      </a>
    </div>
  )
}
