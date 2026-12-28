import { renderToString } from 'react-dom/server'

import { LandingPage } from './components/landing/LandingPage'
import { LanguageProvider } from './i18n/LanguageProvider'
import type { Language } from './i18n/language'

export { languages, supportedLanguages } from './i18n/language'
export { metadata, origin } from './i18n/metadata'

export function renderLandingPage(assistedTrackingDemoUrl: string, language: Language) {
  return renderToString(
    <LanguageProvider initial={language} route="landing">
      <LandingPage assistedTrackingDemoUrl={assistedTrackingDemoUrl} />
    </LanguageProvider>,
  )
}
