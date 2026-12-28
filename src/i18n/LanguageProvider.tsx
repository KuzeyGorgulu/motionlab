import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { MotionLabRoute } from '../routing'
import {
  isLanguage, languages, pathLanguage, preferenceKey, supportedLanguages, type Language,
} from './language'
import { updateDocument } from './metadata'
import { translator, type Translate } from './translate'

interface LanguageContextValue {
  language: Language
  t: Translate
  select: (language: Language) => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('Missing LanguageProvider')
  return context
}

interface Props {
  initial: Language
  preferred?: Language
  route: MotionLabRoute
  children: ReactNode
}

export function LanguageProvider({ initial, preferred, route, children }: Props) {
  const [language, setLanguage] = useState(initial)
  // Hydrate the exact build-time locale before applying a browser preference.
  useEffect(() => {
    if (preferred) setLanguage(preferred)
  }, [preferred])

  useEffect(() => {
    updateDocument(language, route)
    const url = new URL(window.location.href)
    if (route === 'landing' && pathLanguage(url.pathname)) {
      url.pathname = languages[language].path
    } else if (route === 'app' && url.searchParams.has('lang')) {
      url.searchParams.set('lang', language)
    }
    if (url.href !== window.location.href) history.replaceState(history.state, '', url)
  }, [language, route])

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    t: translator(language),
    select(next) {
      setLanguage(next)
      try {
        window.localStorage.setItem(preferenceKey, next)
      } catch {
        // Preferences are optional and independent of experiment data.
      }
    },
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function LanguageSelector() {
  const { language, select, t } = useLanguage()
  return (
    <select className="language-selector" aria-label={t('Language')} value={language}
      onChange={({ currentTarget }) => {
        if (isLanguage(currentTarget.value)) select(currentTarget.value)
      }}
    >
      {supportedLanguages.map(code => (
        <option key={code} value={code} lang={code}>{languages[code].name}</option>
      ))}
    </select>
  )
}
