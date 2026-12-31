import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Route, Routes } from 'react-router'
import { Header } from './components/Header'
import { EndgamePage } from './pages/EndgamePage'
import { Endgames } from './pages/Endgames'
import { FreeBoard } from './pages/FreeBoard'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'
import { Lessons } from './pages/Lessons'
import { NotFound } from './pages/NotFound'
import { OpeningDetail } from './pages/OpeningDetail'
import { OpeningLinePage } from './pages/OpeningLinePage'
import { OpeningReview } from './pages/OpeningReview'
import { Openings } from './pages/Openings'
import { Settings } from './pages/Settings'
import { Tactics } from './pages/Tactics'
import { TacticsReview } from './pages/TacticsReview'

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
          <Route path="lessons" element={<Lessons />} />
          <Route path="lessons/:lesson" element={<LessonPage />} />
          <Route path="endgames" element={<Endgames />} />
          <Route path="endgames/:endgame" element={<EndgamePage />} />
          <Route path="tactics" element={<Tactics />} />
          <Route path="tactics/review" element={<TacticsReview />} />
          <Route path="openings" element={<Openings />} />
          <Route path="openings/review" element={<OpeningReview />} />
          <Route path="openings/:opening" element={<OpeningDetail />} />
          <Route path="openings/:opening/:line" element={<OpeningLinePage />} />
          <Route path="board" element={<FreeBoard />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}
