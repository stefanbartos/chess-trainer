import { useTranslation } from 'react-i18next'
import { ItemGrid } from '../components/ItemGrid'
import { PageTitle } from '../components/PageTitle'
import { useCompleted } from '../data/useCompleted'
import { endgames } from '../endgames/endgames'
import { endgameText } from '../endgames/library'
import type { Language } from '../i18n/language'

export default function Endgames() {
  const { t, i18n } = useTranslation()
  const completed = useCompleted('endgames')

  return (
    <>
      <PageTitle>{t('modes.endgames.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('endgames.intro')}</p>
      {(['mates', 'pawns', 'pieces'] as const).map((group) => (
        <ItemGrid
          key={group}
          title={t(`endgames.groups.${group}`)}
          items={endgames
            .filter((endgame) => endgame.group === group)
            .map((endgame) => ({
              id: endgame.id,
              to: `/endgames/${endgame.id}`,
              name: endgameText(i18n.language as Language, endgame).name,
              note: t(`endgames.goal.${endgame.goal}`),
              completed: completed.has(endgame.id),
            }))}
        />
      ))}
    </>
  )
}
