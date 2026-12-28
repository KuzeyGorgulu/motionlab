import { languages, type Language } from './language'
import { translator } from './translate'
import type { MotionLabRoute } from '../routing'

export const origin = 'https://motionlab.qzeybei.com'

export function metadata(language: Language, route: MotionLabRoute) {
  const t = translator(language)
  const landing = route === 'landing'
  const title = landing ? t('MotionLab | Video motion analysis for physics experiments') : t('MotionLab Workspace')
  const description = landing
    ? t('MotionLab is a local-first browser tool for turning ordinary videos into measurable physics experiments.')
    : t('MotionLab workspace for local video motion analysis.')
  const canonical = origin + (landing ? languages[language].path : '/app')
  return {
    title, description, canonical,
    openGraph: {
      title, description, url: canonical, type: 'website', site_name: 'MotionLab',
      locale: languages[language].locale, image: origin + '/demo/motionlab-demo-poster.jpg',
    },
  }
}

export function updateDocument(language: Language, route: MotionLabRoute) {
  const page = metadata(language, route)
  document.documentElement.lang = language
  document.title = page.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', page.canonical)
  for (const [key, content] of Object.entries(page.openGraph)) {
    document.querySelector(`meta[property="og:${key}"]`)?.setAttribute('content', content)
  }
}
