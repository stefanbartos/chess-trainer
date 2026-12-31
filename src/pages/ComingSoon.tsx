import { useTranslation } from 'react-i18next'
import { PageTitle } from '../components/PageTitle'
import type { modes } from '../modes'

export function ComingSoon({ mode }: { mode: (typeof modes)[number]['id'] }) {
  const { t } = useTranslation()

  return (
    <>
      <PageTitle key={mode}>{t(`modes.${mode}.title`)}</PageTitle>
      <p className="mt-3 text-lg">{t(`modes.${mode}.description`)}</p>
      <p className="mt-3 text-muted">{t('comingSoon')}</p>
    </>
  )
}
