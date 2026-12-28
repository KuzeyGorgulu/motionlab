import { inject, type BeforeSendEvent } from '@vercel/analytics'
import { languages, pathLanguage } from '../i18n/language'
import { origin } from '../i18n/metadata'

const consentKey = 'motionlab.landingPageViews.v1'
let initialized = false

export function mayOfferAnalytics() {
  return location.origin === origin && navigator.doNotTrack !== '1' &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
}

export function hasConsent() {
  try {
    return mayOfferAnalytics() && localStorage.getItem(consentKey) === 'yes'
  } catch {
    return false
  }
}

export function setConsent(enabled: boolean) {
  try {
    if (enabled && mayOfferAnalytics()) localStorage.setItem(consentKey, 'yes')
    else localStorage.removeItem(consentKey)
  } catch {
    // Storage is optional. Fail closed.
  }
  return hasConsent()
}

export function publicPageView(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== 'pageview') return null
  try {
    const url = new URL(event.url, origin)
    const language = pathLanguage(url.pathname)
    if (url.origin !== origin || !language) return null
    return { type: 'pageview', url: origin + languages[language].path }
  } catch {
    return null
  }
}

export function startLandingAnalytics() {
  if (initialized || !hasConsent()) return
  try {
    initialized = true
    inject({
      beforeSend: event => hasConsent() ? publicPageView(event) : null,
    })
  } catch {
    // A missing or blocked analytics script must never interrupt the page.
  }
}
