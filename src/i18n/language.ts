export const languages = {
  en: { name: 'English', path: '/', locale: 'en_US' },
  it: { name: 'Italiano', path: '/it', locale: 'it_IT' },
  tr: { name: 'Türkçe', path: '/tr', locale: 'tr_TR' },
  de: { name: 'Deutsch', path: '/de', locale: 'de_DE' },
  fr: { name: 'Français', path: '/fr', locale: 'fr_FR' },
  es: { name: 'Español', path: '/es', locale: 'es_ES' },
} as const

export type Language = keyof typeof languages
export const supportedLanguages = Object.keys(languages) as Language[]
export const preferenceKey = 'motionlab.language.v1'

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.hasOwn(languages, value)
}

export function pathLanguage(pathname: string): Language | undefined {
  const path = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/'
  return supportedLanguages.find((code) => languages[code].path === path)
}

export function preferredLanguage(saved: unknown, preferences: readonly string[]): Language {
  if (isLanguage(saved)) return saved
  for (const preference of preferences) {
    const code = preference.toLowerCase().split('-')[0]
    if (isLanguage(code)) return code
  }
  return 'en'
}
