import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { setLanguage, useLanguageChoice } from '../i18n'
import { isLanguage, languages } from '../i18n/language'
import { modes } from '../modes'

export function Header() {
  const { t } = useTranslation()
  const choice = useLanguageChoice()

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 px-4 md:gap-x-6">
        <Link to="/" className="py-3 text-lg font-bold">
          {t('appName')}
        </Link>
        <nav aria-label={t('nav.label')} className="order-last w-full md:order-none md:w-auto">
          <ul className="flex flex-wrap gap-x-4 md:gap-x-5">
            {modes.map(({ id }) => (
              <li key={id}>
                <NavLink
                  to={`/${id}`}
                  className="block border-b-2 border-transparent py-3 text-sm hover:text-accent aria-[current=page]:border-accent aria-[current=page]:font-semibold md:text-base"
                >
                  {t(`modes.${id}.title`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <select
            aria-label={t('language')}
            value={choice}
            onChange={(event) => {
              const { value } = event.target
              setLanguage(isLanguage(value) ? value : 'system')
            }}
            className="rounded-md border border-muted bg-surface px-2 py-1.5"
          >
            <option value="system">{t('languageSystem')}</option>
            {Object.entries(languages).map(([code, name]) => (
              <option key={code} value={code} lang={code}>
                {name}
              </option>
            ))}
          </select>
          <NavLink
            to="/settings"
            aria-label={t('nav.settings')}
            title={t('nav.settings')}
            className="-mr-2 rounded-md border-b-2 border-transparent p-2 hover:text-accent aria-[current=page]:border-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 7h9m4 0h3M4 17h3m4 0h9" />
              <circle cx="15" cy="7" r="2" />
              <circle cx="9" cy="17" r="2" />
            </svg>
          </NavLink>
        </div>
      </div>
    </header>
  )
}
