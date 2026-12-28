import { useLanguage } from '../../i18n/LanguageProvider'
import type { ReactNode } from 'react'

import type { LocalVideoSource, VideoMetadata } from '../../types/video'
import { FALLBACK_FRAME_RATE, formatTimestamp } from '../../video/timing'
import { DisclosureSection } from '../guidance/DisclosureSection'
import { ShieldIcon } from '../Icons'

interface VideoInspectorProps {
  source: LocalVideoSource
  metadata: VideoMetadata | null
  children?: ReactNode
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`

  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[unitIndex]}`
}

function videoSummary(metadata: VideoMetadata | null): string {
  return metadata === null
    ? 'Reading video information…'
    : `${metadata.width} × ${metadata.height} · ${formatTimestamp(metadata.duration)}`
}

export function VideoInspector({ source, metadata, children }: VideoInspectorProps) {
  const { language, t } = useLanguage()
  return (
    <aside className="inspector" aria-label={t('Workspace inspector')}>
      {children}

      <section className="inspector__section inspector__section--disclosure">
        <DisclosureSection title={t('Video details')} summary={t(videoSummary(metadata))}>
          <dl className="property-list">
            <div>
              <dt>{t('Resolution')}</dt>
              <dd>{metadata === null ? t('Reading…') : `${metadata.width} × ${metadata.height} px`}</dd>
            </div>
            <div>
              <dt>{t('Duration')}</dt>
              <dd>{formatTimestamp(metadata?.duration ?? null)}</dd>
            </div>
            <div>
              <dt>{t('File size')}</dt>
              <dd>{formatFileSize(source.size)}</dd>
            </div>
            <div>
              <dt>{t('Media type')}</dt>
              <dd title={t(source.type)}>{t(source.type)}</dd>
            </div>
            <div>
              <dt>{t('Modified')}</dt>
              <dd>{new Date(source.lastModified).toLocaleDateString(language)}</dd>
            </div>
          </dl>
        </DisclosureSection>
      </section>

      <section className="inspector__section inspector__section--disclosure">
        <DisclosureSection
          title={t('Advanced timing')}
          summary={t('Timestamp-based · {fps} fps step fallback', { fps: FALLBACK_FRAME_RATE })}
        >
          <dl className="property-list">
            <div>
              <dt>{t('Video position')}</dt>
              <dd>{t('Media timestamp')}</dd>
            </div>
            <div>
              <dt>{t('Frame stepping')}</dt>
              <dd>≈ {(1000 / FALLBACK_FRAME_RATE).toFixed(1)} {t('ms per step')}</dd>
            </div>
          </dl>
          <p className="inspector__note">
            {t('Frame buttons perform timestamp seeks using a {fps} fps fallback. Exact adjacent-frame access depends on the source codec and browser decoder and is not guaranteed.', { fps: FALLBACK_FRAME_RATE })}
          </p>
        </DisclosureSection>
      </section>

      <section className="inspector__privacy">
        <ShieldIcon />
        <div>
          <strong>{t('On-device session')}</strong>
          <span>{t('This file has not been uploaded.')}</span>
        </div>
      </section>
    </aside>
  )
}
