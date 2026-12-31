import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import { modes } from '../modes'

export function Home() {
  const { t } = useTranslation()

  return (
    <>
      <PageTitle>{t('home.title')}</PageTitle>
      <p className="mt-3 max-w-prose text-lg text-muted">{t('home.intro')}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {modes.map(({ id, icon }) => (
          <li
            key={id}
            className="relative flex gap-4 rounded-xl border border-line bg-surface p-5 hover:border-accent"
          >
            <span aria-hidden="true" className="text-5xl leading-none text-accent">
              {icon}
            </span>
            <div>
              <h2 className="text-xl font-semibold">
                <Link to={`/${id}`} className="after:absolute after:inset-0 after:rounded-xl">
                  {t(`modes.${id}.title`)}
                </Link>
              </h2>
              <p className="mt-1 text-muted">{t(`modes.${id}.description`)}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link to="/board" className="mt-6 inline-block text-accent underline">
        {t('board.title')}
      </Link>
    </>
  )
}
