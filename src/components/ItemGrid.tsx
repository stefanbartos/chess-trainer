import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

interface Item {
  id: string
  to: string
  name: string
  note?: string
  completed: boolean
}

/** A titled group of links, with a tick on the completed ones. */
export function ItemGrid({ title, items }: { title: string; items: Item[] }) {
  const { t } = useTranslation()
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ id, to, name, note, completed }) => (
          <li
            key={id}
            className="relative rounded-xl border border-line bg-surface p-4 hover:border-accent"
          >
            <h3 className="text-lg font-semibold">
              <Link to={to} className="after:absolute after:inset-0 after:rounded-xl">
                {name}
              </Link>
            </h3>
            {note && <p className="mt-1 text-muted">{note}</p>}
            {completed && (
              <p className="mt-2 text-sm font-semibold text-accent">✓ {t('completed')}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
