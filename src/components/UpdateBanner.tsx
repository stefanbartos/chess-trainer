import { useTranslation } from 'react-i18next'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from './Button'

/** Installs the offline copy, and offers a new version without interrupting training. */
export function UpdateBanner() {
  const { t } = useTranslation()
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  return (
    <div aria-live="polite">
      {needRefresh && (
        <div className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-2">
            {t('update.ready')}
            <Button onClick={() => void updateServiceWorker()}>{t('update.apply')}</Button>
          </div>
        </div>
      )}
    </div>
  )
}
