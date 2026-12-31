import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import { db } from '../data/db'
import { endgames } from '../endgames/endgames'
import { endgameText } from '../endgames/library'
import type { Language } from '../i18n/language'

export function Endgames() {
  const { t, i18n } = useTranslation()
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set())

  useEffect(() => {
    let active = true
    db.endgames.toArray().then(
      (rows) => {
        if (active) setCompleted(new Set(rows.map(({ id }) => id)))
      },
      () => {}, // storage is blocked, so nothing is marked as completed
    )
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageTitle>{t('modes.endgames.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('endgames.intro')}</p>
      {(['mates', 'pawns', 'pieces'] as const).map((group) => (
        <section key={group} className="mt-8">
          <h2 className="text-xl font-semibold">{t(`endgames.groups.${group}`)}</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {endgames
              .filter((endgame) => endgame.group === group)
              .map((endgame) => (
                <li
                  key={endgame.id}
                  className="relative rounded-xl border border-line bg-surface p-4 hover:border-accent"
                >
                  <h3 className="text-lg font-semibold">
                    <Link
                      to={`/endgames/${endgame.id}`}
                      className="after:absolute after:inset-0 after:rounded-xl"
                    >
                      {endgameText(i18n.language as Language, endgame).name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-muted">{t(`endgames.goal.${endgame.goal}`)}</p>
                  {completed.has(endgame.id) && (
                    <p className="mt-2 text-sm font-semibold text-accent">
                      ✓ {t('endgames.completed')}
                    </p>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  )
}
