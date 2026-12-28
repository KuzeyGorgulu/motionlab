// Executable proposal only. Nothing in the application imports this module.
import { isLanguage, type Language } from '../src/i18n/language'

const details = {
  app_opened: [undefined],
  language_changed: [undefined],
  video_loaded: ['local', 'sample', 'relinked'],
  calibration_completed: [undefined],
  tracking_started: ['manual', 'assisted'],
  suggestions_accepted: [undefined],
  analysis_ready: ['raw', 'smoothed'],
  graph_viewed: ['position', 'velocity', 'acceleration', 'residuals'],
  export_generated: ['csv', 'json', 'svg', 'html', 'motionlab'],
} as const

type Name = keyof typeof details
export type ProductEvent = {
  [K in Name]: { name: K; language: Language } &
    (typeof details[K][number] extends undefined
      ? { detail?: never }
      : { detail: typeof details[K][number] })
}[Name]

// A future adapter would supply a sink and a live consent/privacy check.
// The same transient operation token survives retries, never leaves this scope
// and is never derived from a file, sample, user, or project identifier.
export function proposedDispatcher(
  allowed: () => boolean,
  sink: (event: ProductEvent) => void | Promise<void>,
) {
  const seen = new WeakSet<object>()
  return (operation: object, event: ProductEvent) => {
    try {
      if (seen.has(operation)) return
      seen.add(operation)
      if (!allowed()) return
      const { name, language, detail } = event
      if (!isLanguage(language) || typeof name !== 'string' || !Object.hasOwn(details, name)) return
      const allowedDetails: readonly (string | undefined)[] = details[name]
      if (!allowedDetails.includes(detail)) return
      const payload = detail === undefined ? { name, language } : { name, language, detail }
      void Promise.resolve(sink(payload as ProductEvent)).catch(() => {})
    } catch {
      // An unavailable analytics provider cannot affect the experiment.
    }
  }
}
