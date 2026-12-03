import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <App />
      </HashRouter>
    </ErrorBoundary>
  </StrictMode>,
)

// Убираем стартовый splash после первого кадра React; тяжёлые чанки
// (курс, поиск, редактор) дальше показывают собственные fallback'и.
const splash = document.getElementById('boot-splash')
if (splash) {
  requestAnimationFrame(() => {
    splash.classList.add('is-hidden')
    window.setTimeout(() => splash.remove(), 220)
  })
}
