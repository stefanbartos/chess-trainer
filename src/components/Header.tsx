import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { setLanguage } from '../i18n'
import { isLanguage, languages } from '../i18n/language'
import { modes } from '../modes'

export function Header() {
  const { t, i18n } = useTranslation()
  const links = [
    ...modes.map(({ id }) => ({ to: `/${id}`, text: t(`modes.${id}.title`) })),
    { to: '/settings', text: t('nav.settings') },
  ]

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4">
        <Link to="/" className="py-3 text-lg font-bold">
          {t('appName')}
        </Link>
        <nav aria-label={t('nav.label')} className="order-last w-full md:order-none md:w-auto">
          <ul className="flex flex-wrap gap-x-4 md:gap-x-5">
            {links.map(({ to, text }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className="block border-b-2 border-transparent py-3 text-sm hover:text-accent aria-[current=page]:border-accent aria-[current=page]:font-semibold md:text-base"
                >
                  {text}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <select
          aria-label={t('language')}
          value={i18n.language}
          onChange={(event) => {
            if (isLanguage(event.target.value)) setLanguage(event.target.value)
          }}
          className="rounded-md border border-muted bg-surface px-2 py-1.5"
        >
          {Object.entries(languages).map(([code, name]) => (
            <option key={code} value={code} lang={code}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </header>
  )
}
