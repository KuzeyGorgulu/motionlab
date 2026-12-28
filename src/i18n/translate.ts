import type { Language } from './language'
import it from './it.json'
import tr from './tr.json'
import de from './de.json'
import fr from './fr.json'
import es from './es.json'

// English source messages are the fallback. Never look up user-entered text.
const catalogs: Record<Language, Readonly<Record<string, string>>> = { en: {}, it, tr, de, fr, es }
type Values = Readonly<Record<string, string | number>>
export type Translate = (source: string, values?: Values) => string

export function translator(language: Language): Translate {
  const catalog = catalogs[language]
  return (source, values) => {
    const message = Object.hasOwn(catalog, source) ? catalog[source]! : source
    return values === undefined ? message : message.replace(/\{(\w+)\}/g,
      (token, key: string) => Object.hasOwn(values, key) ? String(values[key]) : token)
  }
}

export const english = translator('en')

// The scientific and worker APIs predate localization. Only their fixed numeric
// diagnostics need arguments recovered here. Project text is never parsed.
export function diagnostic(t: Translate, message: string): string {
  const prefix = 'The current experiment could not be saved safely.'
  if (message.startsWith(prefix + ' ')) {
    return t(prefix) + ' ' + diagnostic(t, message.slice(prefix.length + 1))
  }
  const model = /^Not enough samples for this model\. At least (\d+) valid observations are required\.$/.exec(message)
  if (model) return t('Not enough samples for this model. At least {count} valid observations are required.', { count: model[1]! })
  const version = /^MotionLab project version ([\d.e+-]+) is not supported\. Existing work is safe\.$/.exec(message)
  if (version) return t('MotionLab project version {version} is not supported. Existing work is safe.', { version: version[1]! })
  const lost = /^Tracking lost after (\d+) consecutive frames\./.exec(message)
  if (lost) return t('Tracking lost after {count} consecutive frames. Try reseeding the target near the last reliable position.', { count: lost[1]! })
  return t(message)
}
