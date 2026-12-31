import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { EndgameTrainer } from '../components/EndgameTrainer'
import { PageTitle } from '../components/PageTitle'
import { endgames } from '../endgames/endgames'
import { endgameText, findEndgame } from '../endgames/library'
import type { Language } from '../i18n/language'
import { NotFound } from './NotFound'

export default function EndgamePage() {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const endgame = findEndgame(useParams().endgame)
  if (!endgame) return <NotFound />

  const { name, idea } = endgameText(language, endgame)
  const next = endgames[endgames.indexOf(endgame) + 1]

  return (
    <>
      <Link to="/endgames" className="text-accent underline">
        {t('endgames.all')}
      </Link>
      <div className="mt-3">
        <PageTitle key={endgame.id}>{name}</PageTitle>
      </div>
      <EndgameTrainer key={endgame.id} endgame={endgame} idea={idea}>
        {next && (
          <p>
            <Link to={`/endgames/${next.id}`} className="text-accent underline">
              {t('endgames.next', { name: endgameText(language, next).name })}
            </Link>
          </p>
        )}
      </EndgameTrainer>
    </>
  )
}
