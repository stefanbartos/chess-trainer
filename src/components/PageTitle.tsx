import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigationType } from 'react-router'

/** Page heading. Also sets the tab title and announces navigation to screen readers. */
export function PageTitle({ children }: { children: string }) {
  const { t } = useTranslation()
  const heading = useRef<HTMLHeadingElement>(null)
  const navigated = useNavigationType() !== 'POP' // POP is the first load, or back/forward

  useEffect(() => {
    if (navigated) heading.current?.focus()
  }, [navigated])

  return (
    <>
      <title>{`${children} – ${t('appName')}`}</title>
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
        {children}
      </h1>
    </>
  )
}
