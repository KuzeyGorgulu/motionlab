import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { LanguageProvider } from './i18n/LanguageProvider'
import { isLanguage, pathLanguage, preferredLanguage, preferenceKey, type Language } from './i18n/language'

import App from './App'
import { LandingPage } from './components/landing/LandingPage'
import { resolveMotionLabRoute } from './routing'
import './styles.css'

function browserLanguage(): Language {
  let saved: string | null = null
  try {
    saved = window.localStorage.getItem(preferenceKey)
  } catch {
    // The selector still works in memory when storage is blocked.
  }
  return preferredLanguage(saved, navigator.languages?.length ? navigator.languages : [navigator.language])
}

const root = document.getElementById('root')

if (root === null) {
  throw new Error('MotionLab could not find its root element.')
}

const route = resolveMotionLabRoute(window.location.pathname)

const pathLocale = pathLanguage(window.location.pathname)
const requested = new URLSearchParams(window.location.search).get('lang')
const preferred = route === 'app' && isLanguage(requested)
  ? requested
  : pathLocale && pathLocale !== 'en' ? pathLocale : browserLanguage()
const hydrate = route === 'landing' && root.hasChildNodes()

document.body.classList.toggle('landing-mode', route === 'landing')

const application = (
  <StrictMode>
    <LanguageProvider route={route} initial={hydrate ? pathLocale ?? 'en' : preferred} preferred={preferred}>
      {route === 'app' ? <App /> : <LandingPage />}
    </LanguageProvider>
  </StrictMode>
)

if (hydrate) {
  hydrateRoot(root, application)
} else {
  createRoot(root).render(application)
}
