import { useTranslation } from 'react-i18next'

interface Props {
  /** Already in the user's notation. */
  sans: string[]
  blackStarts?: boolean
  firstNumber?: number
}

export function MoveList({ sans, blackStarts = false, firstNumber = 1 }: Props) {
  const { t } = useTranslation()
  if (!sans.length) return null

  const plies = blackStarts ? ['…', ...sans] : sans
  const rounds = Array.from({ length: Math.ceil(plies.length / 2) }, (_, i) =>
    plies.slice(i * 2, i * 2 + 2),
  )
  return (
    <ol
      aria-label={t('board.moves')}
      start={firstNumber}
      className="max-h-64 list-inside list-decimal overflow-y-auto"
    >
      {rounds.map((round, index) => (
        <li key={index}>{round.join(' ')}</li>
      ))}
    </ol>
  )
}
