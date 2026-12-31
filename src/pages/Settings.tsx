import { useTranslation } from 'react-i18next'
import { BackupSettings } from '../components/BackupSettings'
import { PageTitle } from '../components/PageTitle'
import { setTheme, themes, useTheme } from '../theme'

export default function Settings() {
  const { t } = useTranslation()
  const current = useTheme()

  return (
    <>
      <PageTitle>{t('settings.title')}</PageTitle>
      <fieldset className="mt-6">
        <legend className="text-xl font-semibold">{t('settings.theme')}</legend>
        {themes.map((theme) => (
          <label key={theme} className="flex w-fit items-center gap-3 py-2">
            <input
              type="radio"
              name="theme"
              className="size-4"
              checked={theme === current}
              onChange={() => setTheme(theme)}
            />
            {t(`settings.themes.${theme}`)}
          </label>
        ))}
      </fieldset>
      <BackupSettings />
    </>
  )
}
