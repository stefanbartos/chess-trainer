import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'

export function NotFound() {
  const { t } = useTranslation()

  return (
    <>
      <PageTitle>{t('notFound.title')}</PageTitle>
      <Link to="/" className="mt-4 inline-block text-accent underline">
        {t('notFound.home')}
      </Link>
    </>
  )
}
