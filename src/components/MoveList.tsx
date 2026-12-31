import { useTranslation } from 'react-i18next'

/** Numbered moves, already in the user's notation. */
export function MoveList({ sans }: { sans: string[] }) {
  const { t } = useTranslation()
  const rounds = Array.from({ length: Math.ceil(sans.length / 2) }, (_, i) =>
    sans.slice(i * 2, i * 2 + 2),
  )
  if (!rounds.length) return null

  return (
    <ol aria-label={t('board.moves')} className="max-h-64 list-inside list-decimal overflow-y-auto">
      {rounds.map((round, index) => (
        <li key={index}>{round.join(' ')}</li>
      ))}
    </ol>
  )
}
