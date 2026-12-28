import { useEffect, useState } from 'react'
import { useLanguage } from '../../i18n/LanguageProvider'
import { hasConsent, mayOfferAnalytics, setConsent, startLandingAnalytics } from '../../product/landingAnalytics'

export function AnalyticsPreference() {
  const { t } = useLanguage()
  const [available, setAvailable] = useState(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    setAvailable(mayOfferAnalytics())
    setEnabled(hasConsent())
    startLandingAnalytics()
  }, [])

  if (!available) return <span>MotionLab</span>
  return (
    <label className="landing-analytics">
      <input type="checkbox" checked={enabled} onChange={event => {
        const consent = setConsent(event.currentTarget.checked)
        setEnabled(consent)
        if (consent) startLandingAnalytics()
      }} />
      {t('Allow Vercel to count visits to this public page')}
    </label>
  )
}
