import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { App } from './App'
import './i18n'
import './index.css'

// After a deploy, an old tab may ask for a file that no longer exists. Reload to get the new
// version, but not again and again when the connection is the problem.
window.addEventListener('vite:preloadError', () => {
  const last = Number(sessionStorage.getItem('reloaded-at'))
  if (Date.now() - last < 60_000) return
  sessionStorage.setItem('reloaded-at', String(Date.now()))
  location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
