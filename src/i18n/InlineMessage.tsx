import type { ReactNode } from 'react'
import { useLanguage } from './LanguageProvider'

// Allow each language to position one inline element without accepting HTML.
export function InlineMessage({ source, children }: { source: string; children: ReactNode }) {
  const { t } = useLanguage()
  const [before, after] = t(source).split('{element}')
  return (
    <>
      {before && <span>{before}</span>}
      {children}
      {after && <span>{after}</span>}
    </>
  )
}
