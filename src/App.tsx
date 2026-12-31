import { lazy, Suspense, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Route, Routes } from 'react-router'
import { Header } from './components/Header'
import { UpdateBanner } from './components/UpdateBanner'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

const EndgamePage = lazy(() => import('./pages/EndgamePage'))
const Endgames = lazy(() => import('./pages/Endgames'))
const FreeBoard = lazy(() => import('./pages/FreeBoard'))
const LessonPage = lazy(() => import('./pages/LessonPage'))
const Lessons = lazy(() => import('./pages/Lessons'))
const OpeningDetail = lazy(() => import('./pages/OpeningDetail'))
const OpeningLinePage = lazy(() => import('./pages/OpeningLinePage'))
const OpeningReview = lazy(() => import('./pages/OpeningReview'))
const Openings = lazy(() => import('./pages/Openings'))
const Settings = lazy(() => import('./pages/Settings'))
const Tactics = lazy(() => import('./pages/Tactics'))
const TacticsReview = lazy(() => import('./pages/TacticsReview'))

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
      <UpdateBanner />
      <main ref={main} id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-8 outline-none">
        <Suspense>
          <Routes>
            <Route index element={<Home />} />
            <Route path="tactics" element={<Tactics />} />
            <Route path="tactics/review" element={<TacticsReview />} />
            <Route path="lessons" element={<Lessons />} />
            <Route path="lessons/:lesson" element={<LessonPage />} />
            <Route path="openings" element={<Openings />} />
            <Route path="openings/review" element={<OpeningReview />} />
            <Route path="openings/:opening" element={<OpeningDetail />} />
            <Route path="openings/:opening/:line" element={<OpeningLinePage />} />
            <Route path="endgames" element={<Endgames />} />
            <Route path="endgames/:endgame" element={<EndgamePage />} />
            <Route path="board" element={<FreeBoard />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </>
  )
}
