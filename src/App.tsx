import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Route, Routes } from 'react-router'
import { Header } from './components/Header'
import { modes } from './modes'
import { ComingSoon } from './pages/ComingSoon'
import { FreeBoard } from './pages/FreeBoard'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Settings } from './pages/Settings'

export function App() {
  const { t } = useTranslation()
  const main = useRef<HTMLElement>(null)

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3"
        onClick={(event) => {
          // The URL hash belongs to the router, so move focus ourselves.
          event.preventDefault()
          main.current?.focus()
        }}
      >
        {t('skipToContent')}
      </a>
      <Header />
      <main ref={main} id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-8 outline-none">
        <Routes>
          <Route index element={<Home />} />
          {modes.map(({ id }) => (
            <Route key={id} path={id} element={<ComingSoon mode={id} />} />
          ))}
          <Route path="board" element={<FreeBoard />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}
