import { useLanguage } from '../../i18n/LanguageProvider'
import {
  PauseIcon,
  PlayIcon,
  StepBackIcon,
  StepForwardIcon,
} from '../Icons'
import { formatTimestamp } from '../../video/timing'

const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]

interface TransportControlsProps {
  currentTime: number
  duration: number | null
  isPlaying: boolean
  playbackRate: number
  controlsEnabled: boolean
  timelineEnabled: boolean
  onTogglePlayback: () => Promise<void>
  onSeek: (time: number) => void
  onStep: (direction: -1 | 1) => void
  onPlaybackRateChange: (rate: number) => void
}

export function TransportControls({
  currentTime,
  duration,
  isPlaying,
  playbackRate,
  controlsEnabled,
  timelineEnabled,
  onTogglePlayback,
  onSeek,
  onStep,
  onPlaybackRateChange,
}: TransportControlsProps) {
  const { t } = useLanguage()
  return (
    <section className="transport" aria-label={t('Video transport controls')}>
      <div className="timeline-row">
        <output className="timecode" aria-label={t('Current timestamp')}>
          {formatTimestamp(currentTime)}
        </output>
        <input
          aria-label={t('Video timeline')}
          className="timeline"
          disabled={!timelineEnabled}
          max={duration ?? 1}
          min="0"
          onChange={(event) => onSeek(Number(event.currentTarget.value))}
          step="0.001"
          type="range"
          value={timelineEnabled ? Math.min(currentTime, duration ?? 0) : 0}
        />
        <output className="timecode timecode--duration" aria-label={t('Total duration')}>
          {formatTimestamp(duration)}
        </output>
      </div>

      <div className="transport__lower">
        <div className="transport__buttons">
          <button
            aria-label={t('Step backward by approximately one frame')}
            className="transport-button"
            disabled={!controlsEnabled}
            onClick={() => onStep(-1)}
            title={t('Step backward approximately one frame (Left arrow)')}
            type="button"
          >
            <StepBackIcon />
          </button>
          <button
            aria-label={isPlaying ? t('Pause video') : t('Play video')}
            className="transport-button transport-button--primary"
            disabled={!controlsEnabled}
            onClick={() => void onTogglePlayback()}
            title={isPlaying ? t('Pause (Space)') : t('Play (Space)')}
            type="button"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            aria-label={t('Step forward by approximately one frame')}
            className="transport-button"
            disabled={!controlsEnabled}
            onClick={() => onStep(1)}
            title={t('Step forward approximately one frame (Right arrow)')}
            type="button"
          >
            <StepForwardIcon />
          </button>
        </div>

        <div className="transport__status" title={t('See Advanced timing in the inspector for implementation details')}>
          <span className="status-dot" aria-hidden="true" />
          <span>{t('Approximate frame stepping')}</span>
        </div>

        <label className="rate-control">
          <span>{t('Playback')}</span>
          <select
            aria-label={t('Playback speed')}
            disabled={!controlsEnabled}
            onChange={(event) => onPlaybackRateChange(Number(event.currentTarget.value))}
            value={playbackRate}
          >
            {PLAYBACK_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
