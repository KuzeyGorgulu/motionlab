import { useLanguage } from '../../i18n/LanguageProvider'
import { useEffect, useState, type FormEvent } from 'react'

import type { AssistedSessionState } from '../../assistedTracking/types'
import { formatMeasurementValue, measurePoint } from '../../calibration/measurement'
import type { Calibration } from '../../calibration/types'
import type {
  Track,
  TrackSample,
  TrackingMode,
  TrailMode,
} from '../../tracking/types'
import { formatTimestamp } from '../../video/timing'
import { TrashIcon } from '../Icons'
import { AssistedTrackingControls } from './AssistedTrackingControls'

interface TrackingPanelProps {
  tracks: Track[]
  activeTrack: Track | null
  currentSample: TrackSample | null
  mode: TrackingMode
  trailMode: TrailMode
  advanceAfterMark: boolean
  calibration: Calibration | null
  canUndo: boolean
  canRedo: boolean
  assistedSession: AssistedSessionState
  assistedAverageProcessingMs: number | null
  durationAvailable: boolean
  onCreateTrack: (name: string) => boolean
  onRenameTrack: (id: string, name: string) => void
  onDeleteTrack: (id: string) => void
  onSelectTrack: (id: string) => void
  onBeginMark: () => void
  onBeginEdit: () => void
  onCancelInteraction: () => void
  onTrailModeChange: (mode: TrailMode) => void
  onAdvanceAfterMarkChange: (enabled: boolean) => void
  onDeleteCurrentSample: () => void
  onSeekSample: (time: number) => void
  onUndo: () => void
  onRedo: () => void
  onBeginAssistedSeed: () => void
  onCancelAssistedSeed: () => void
  onStartAssisted: () => void
  onStopAssisted: () => void
  onAcceptAssisted: () => void
  onDiscardAssisted: () => void
}

function coordinateText(sample: TrackSample, calibration: Calibration | null) {
  const native = `${sample.nativePosition.x.toFixed(1)}, ${sample.nativePosition.y.toFixed(1)} px`
  const world = measurePoint(sample.nativePosition, calibration)
  return {
    native,
    world:
      world === null
        ? null
        : `${formatMeasurementValue(world.position.x)}, ${formatMeasurementValue(world.position.y)} ${world.unit}`,
  }
}

export function TrackingPanel({
  tracks,
  activeTrack,
  currentSample,
  mode,
  trailMode,
  advanceAfterMark,
  calibration,
  canUndo,
  canRedo,
  assistedSession,
  assistedAverageProcessingMs,
  durationAvailable,
  onCreateTrack,
  onRenameTrack,
  onDeleteTrack,
  onSelectTrack,
  onBeginMark,
  onBeginEdit,
  onCancelInteraction,
  onTrailModeChange,
  onAdvanceAfterMarkChange,
  onDeleteCurrentSample,
  onSeekSample,
  onUndo,
  onRedo,
  onBeginAssistedSeed,
  onCancelAssistedSeed,
  onStartAssisted,
  onStopAssisted,
  onAcceptAssisted,
  onDiscardAssisted,
}: TrackingPanelProps) {
  const { t } = useLanguage()
  const [draftName, setNewName] = useState<string | null>(null)
  const newName = draftName ?? t('Ball')
  const [renameInput, setRenameInput] = useState(activeTrack?.name ?? '')
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null)

  useEffect(() => {
    setRenameInput(activeTrack?.name ?? '')
    setDeleteConfirmationId(null)
  }, [activeTrack?.id, activeTrack?.name])

  const submitNewTrack = (event: FormEvent) => {
    event.preventDefault()
    if (onCreateTrack(newName)) setNewName('')
  }

  const submitRename = (event: FormEvent) => {
    event.preventDefault()
    if (activeTrack !== null) onRenameTrack(activeTrack.id, renameInput)
  }

  const currentCoordinates =
    currentSample === null ? null : coordinateText(currentSample, calibration)
  const assistedInteractionActive = assistedSession.status !== 'idle'

  return (
    <section className="inspector__section tracking-panel" id="tracking-panel">
      <div className="inspector__heading-row">
        <h2>{t('Tracking')}</h2>
        <span className={mode === 'idle' ? '' : 'tracking-status--active'}>
          {mode === 'idle'
            ? t(tracks.length === 1 ? '{count} track' : '{count} tracks', { count: tracks.length })
            : mode === 'mark'
              ? t('Marking')
              : mode === 'edit'
                ? t('Editing')
                : t('Selecting target')}
        </span>
      </div>

      <p className="tracking-intro">
        {t('Create a track, then measure the object manually or use experimental assistance.')}
      </p>

      <form className="tracking-create" onSubmit={submitNewTrack}>
        <label>
          <span>{t('New track')}</span>
          <input
            aria-label={t('New track name')}
            onChange={(event) => setNewName(event.target.value)}
            placeholder={t('Object name')}
            value={newName}
          />
        </label>
        <button disabled={newName.trim() === ''} type="submit">{t('Create')}</button>
      </form>

      {tracks.length === 0 ? (
        <div className="tracking-empty">
          <strong>{t('No tracks yet')}</strong>
          <span>{t('Create your first track for the object whose motion you want to measure.')}</span>
        </div>
      ) : (
        <div className="track-switcher" role="list" aria-label={t('Tracks')}>
          {tracks.map((track) => {
            const active = track.id === activeTrack?.id
            return (
              <button
                aria-pressed={active}
                className={active ? 'track-choice track-choice--active' : 'track-choice'}
                key={track.id}
                onClick={() => onSelectTrack(track.id)}
                role="listitem"
                type="button"
              >
                <span className="track-color" style={{ backgroundColor: track.color }} />
                <span>{track.name}</span>
                <small>{track.samples.length}</small>
              </button>
            )
          })}
        </div>
      )}

      {activeTrack !== null && (
        <>
          <div className="tracking-next-action" aria-live="polite">
            <strong>
              {activeTrack.samples.length === 0
                ? t('Mark the object')
                : activeTrack.samples.length < 3
                  ? t('Keep tracking')
                  : t('Motion data ready')}
            </strong>
            <span>
              {activeTrack.samples.length === 0
                ? t('Pause the video, choose Mark point, then click the object.')
                : activeTrack.samples.length < 3
                  ? t('Add measurements at more video positions for useful motion analysis.')
                  : t('Continue refining points or inspect the Analysis graph and numerical results.')}
            </span>
          </div>
          <div className="tracking-mode-actions">
            <button
              aria-pressed={mode === 'mark'}
              className={mode === 'mark' ? 'calibration-action calibration-action--primary' : 'calibration-action'}
              disabled={assistedInteractionActive}
              onClick={mode === 'mark' ? onCancelInteraction : onBeginMark}
              type="button"
            >
              {mode === 'mark' ? t('Stop marking') : t('Mark point (T)')}
            </button>
            <button
              aria-pressed={mode === 'edit'}
              className={mode === 'edit' ? 'calibration-action calibration-action--primary' : 'calibration-action'}
              disabled={currentSample === null || assistedInteractionActive}
              onClick={mode === 'edit' ? onCancelInteraction : onBeginEdit}
              type="button"
            >
              {mode === 'edit' ? t('Stop editing') : t('Edit current')}
            </button>
          </div>

          <label className="tracking-advance">
            <span>
              <input
                checked={advanceAfterMark}
                disabled={assistedInteractionActive}
                onChange={(event) => onAdvanceAfterMarkChange(event.target.checked)}
                type="checkbox"
              />
              {t('Advance after mark')}
            </span>
            <small>{t('Automatically steps forward by one approximate frame after placing a point.')}</small>
          </label>

          <AssistedTrackingControls
            averageProcessingMs={assistedAverageProcessingMs}
            durationAvailable={durationAvailable}
            hasCurrentSample={currentSample !== null}
            onAccept={onAcceptAssisted}
            onBeginSeed={onBeginAssistedSeed}
            onCancelSeed={onCancelAssistedSeed}
            onDiscard={onDiscardAssisted}
            onStart={onStartAssisted}
            onStop={onStopAssisted}
            session={assistedSession}
          />

          <label className="tracking-trail">
            <span>{t('Trail')}</span>
            <select
              onChange={(event) => onTrailModeChange(event.target.value as TrailMode)}
              value={trailMode}
            >
              <option value="past">{t('Past + current')}</option>
              <option value="all">{t('All (future muted)')}</option>
              <option value="current">{t('Current only')}</option>
            </select>
          </label>

          <form className="tracking-rename" onSubmit={submitRename}>
            <label>
              <span>{t('Active track name')}</span>
              <input
                aria-label={t('Active track name')}
                onChange={(event) => setRenameInput(event.target.value)}
                value={renameInput}
              />
            </label>
            <button disabled={renameInput.trim() === ''} type="submit">{t('Rename')}</button>
          </form>

          <div className="tracking-current">
            <div className="tracking-current__heading">
              <strong>{t('Current frame')}</strong>
              <span>{currentSample === null ? t('No sample') : t('Sample marked')}</span>
            </div>
            {currentSample === null ? (
              <p>{t('Use Mark point and click the object on this frame.')}</p>
            ) : (
              <dl>
                <div><dt>{t('Video point')}</dt><dd>{currentCoordinates?.native}</dd></div>
                {currentCoordinates?.world !== null && (
                  <div><dt>{t('World')}</dt><dd>{currentCoordinates?.world}</dd></div>
                )}
              </dl>
            )}
            <button
              className="tracking-delete-sample"
              disabled={currentSample === null || assistedInteractionActive}
              onClick={onDeleteCurrentSample}
              type="button"
            >
              {t('Delete current sample')}
            </button>
          </div>

          <div className="tracking-history" aria-label={t('Track history')}>
            <button disabled={!canUndo} onClick={onUndo} type="button">{t('Undo track change')}</button>
            <button disabled={!canRedo} onClick={onRedo} type="button">{t('Redo')}</button>
          </div>

          <div className="track-samples">
            <div className="track-samples__heading">
              <strong>{t('Samples')}</strong>
              <span>{activeTrack.samples.length}</span>
            </div>
            {activeTrack.samples.length === 0 ? (
              <p>{t('No measurements yet. Use Mark point and click the object on the paused video.')}</p>
            ) : (
              <ol>
                {activeTrack.samples.map((sample) => {
                  const coordinates = coordinateText(sample, calibration)
                  return (
                    <li key={sample.id}>
                      <button onClick={() => onSeekSample(sample.time)} type="button">
                        <strong>{formatTimestamp(sample.time)}</strong>
                        <span>{coordinates.native}</span>
                        {coordinates.world !== null && <small>{coordinates.world}</small>}
                      </button>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>

          <div className="tracking-delete-track">
            {deleteConfirmationId === activeTrack.id ? (
              <>
                <span>{t('Delete “{name}” and all samples?', { name: activeTrack.name })}</span>
                <button
                  className="calibration-action calibration-action--danger"
                  onClick={() => onDeleteTrack(activeTrack.id)}
                  type="button"
                >
                  {t('Confirm delete')}
                </button>
                <button onClick={() => setDeleteConfirmationId(null)} type="button">{t('Cancel')}</button>
              </>
            ) : (
              <button
                className="tracking-delete-track__start"
                onClick={() => setDeleteConfirmationId(activeTrack.id)}
                type="button"
              >
                <TrashIcon /> {t('Delete track')}
              </button>
            )}
          </div>
        </>
      )}

      <p className="annotation-inspector__scope">
        {t('Confirmed video points · frame-associated · editable')}
      </p>
    </section>
  )
}
