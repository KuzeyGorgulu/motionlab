import { useLanguage } from '../../i18n/LanguageProvider'
import { diagnostic } from '../../i18n/translate'
import type { AssistedSessionState } from '../../assistedTracking/types'

interface AssistedTrackingControlsProps {
  session: AssistedSessionState
  averageProcessingMs: number | null
  hasCurrentSample: boolean
  durationAvailable: boolean
  onAccept: () => void
  onBeginSeed: () => void
  onCancelSeed: () => void
  onDiscard: () => void
  onStart: () => void
  onStop: () => void
}

const STATUS_LABELS: Record<AssistedSessionState['status'], string> = {
  idle: 'Not seeded',
  'seed-selecting': 'Select target on video',
  seeded: 'Ready to start',
  running: 'Running',
  stopped: 'Stopped',
  failed: 'Stopped — uncertain',
  completed: 'Completed',
}

export function AssistedTrackingControls({
  session,
  averageProcessingMs,
  hasCurrentSample,
  durationAvailable,
  onAccept,
  onBeginSeed,
  onCancelSeed,
  onDiscard,
  onStart,
  onStop,
}: AssistedTrackingControlsProps) {
  const { t } = useLanguage()
  const canStart =
    session.status === 'seeded' ||
    (session.status === 'stopped' && session.canResume)
  const canSeed = session.status !== 'running' && session.suggestions.length === 0
  const canResolve = session.status !== 'idle' && session.status !== 'running'

  return (
    <details
      className="assisted-tracking"
      open={session.status === 'idle' ? undefined : true}
    >
      <summary>
        <span className="assisted-tracking__heading">
          <strong id="assisted-tracking-title">{t('Assisted tracking')}</strong>
          <span>{t('Experimental')}</span>
        </span>
        <small>{t('Seed once, then review local frame-by-frame suggestions.')}</small>
      </summary>
      <div className="assisted-tracking__body">
        <p>{t('Forward-only local template matching. Uncertain video positions are skipped instead of guessed.')}</p>
        <p className="assisted-tracking__limitation">
          {t('May lose fast or visually ambiguous targets. Manual correction and reseeding may be required.')}
        </p>

        <div className="assisted-tracking__status" aria-live="polite">
          <span>{t('Status')}</span>
          <strong>{t(STATUS_LABELS[session.status])}</strong>
          <span>{t('Direction')}</span>
          <strong>{t('Forward')}</strong>
        </div>

        {session.status === 'idle' && (
          <p className="assisted-tracking__message">
            {t('Pause on the target, seed its measurement point, then start assistance.')}
          </p>
        )}

        <div className="assisted-tracking__actions">
          {session.status === 'seed-selecting' ? (
            <button onClick={onCancelSeed} type="button">{t('Cancel seed')}</button>
          ) : (
            <button disabled={!canSeed} onClick={onBeginSeed} type="button">
              {hasCurrentSample ? t('Seed current point') : t('Seed target')}
            </button>
          )}
          {session.status === 'running' ? (
            <button className="calibration-action calibration-action--danger" onClick={onStop} type="button">
              {t('Stop')}
            </button>
          ) : (
            <button disabled={!canStart || !durationAvailable} onClick={onStart} type="button">{t('Start')}</button>
          )}
        </div>

        {!durationAvailable && (
          <p role="status" className="assisted-tracking__message">
            {t('The video duration is unavailable. Try playing the video to the end before starting assisted tracking.')}
          </p>
        )}

        {(session.framesProcessed > 0 || session.latestConfidence !== null) && (
          <dl className="assisted-tracking__metrics">
            <div><dt>{t('Confidence')}</dt><dd>{session.latestConfidence?.toFixed(2) ?? '—'}</dd></div>
            <div><dt>{t('Processed')}</dt><dd>{session.framesProcessed} {t(session.framesProcessed === 1 ? 'frame' : 'frames')}</dd></div>
            <div><dt>{t('Elapsed')}</dt><dd>{(session.elapsedMs / 1000).toFixed(2)} s</dd></div>
            <div><dt>{t('Average')}</dt><dd>{averageProcessingMs === null ? '—' : `${averageProcessingMs.toFixed(1)} ${t('ms/frame')}`}</dd></div>
          </dl>
        )}

        {session.failureReason !== null && (
          <p
            className={session.status === 'failed' ? 'assisted-tracking__message assisted-tracking__message--failure' : 'assisted-tracking__message'}
            role={session.status === 'failed' ? 'alert' : 'status'}
          >
            {diagnostic(t, session.failureReason)}
          </p>
        )}

        {canResolve && (
          <div className="assisted-tracking__resolve">
            <button
              disabled={session.suggestions.length === 0}
              onClick={onAccept}
              type="button"
            >
              {t('Accept suggestions (')}{session.suggestions.length})
            </button>
            <button onClick={onDiscard} type="button">{t('Discard')}</button>
          </div>
        )}
      </div>
    </details>
  )
}
