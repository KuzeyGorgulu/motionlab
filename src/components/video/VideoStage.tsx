import { useLanguage } from '../../i18n/LanguageProvider'
import { useMemo, useRef, type RefObject } from 'react'

import { useElementSize } from '../../hooks/useElementSize'
import type { VideoController } from '../../hooks/useVideoController'
import type { VideoMetadata } from '../../types/video'
import { getContainedContentRect } from '../../video/geometry'
import {
  AnnotationCanvas,
  type AnnotationCanvasProps,
} from '../annotations/AnnotationCanvas'

interface VideoStageProps {
  sourceUrl: string
  videoName: string
  videoRef: RefObject<HTMLVideoElement | null>
  metadata: VideoMetadata | null
  mediaError: string | null
  mediaEvents: VideoController['mediaEvents']
  annotationLayer: Omit<AnnotationCanvasProps, 'contentRect' | 'nativeSize'>
}

export function VideoStage({
  sourceUrl,
  videoName,
  videoRef,
  metadata,
  mediaError,
  mediaEvents,
  annotationLayer,
}: VideoStageProps) {
  const { t } = useLanguage()
  const stageRef = useRef<HTMLDivElement>(null)
  const stageSize = useElementSize(stageRef)
  const contentRect = useMemo(
    () =>
      getContainedContentRect(stageSize, {
        width: metadata?.width ?? 0,
        height: metadata?.height ?? 0,
      }),
    [metadata?.height, metadata?.width, stageSize],
  )

  return (
    <div className="video-stage" ref={stageRef}>
      <video
        aria-label={t('Local video: {name}', { name: videoName })}
        className="video-stage__video"
        onDurationChange={mediaEvents.onDurationChange}
        onEnded={mediaEvents.onEnded}
        onError={mediaEvents.onError}
        onLoadedMetadata={mediaEvents.onLoadedMetadata}
        onPause={mediaEvents.onPause}
        onPlay={mediaEvents.onPlay}
        onSeeked={mediaEvents.onSeeked}
        onSeeking={mediaEvents.onSeeking}
        onTimeUpdate={mediaEvents.onTimeUpdate}
        playsInline
        preload="metadata"
        ref={videoRef}
        src={sourceUrl}
      />
      {metadata !== null && contentRect.width > 0 && (
        <AnnotationCanvas
          {...annotationLayer}
          contentRect={contentRect}
          nativeSize={{ width: metadata.width, height: metadata.height }}
        />
      )}
      {metadata === null && mediaError === null && (
        <div className="video-stage__status" role="status">
          <span className="status-spinner" aria-hidden="true" />
          {t('Reading video metadata…')}
        </div>
      )}
      {mediaError !== null && (
        <div className="video-stage__error" role="alert">
          <strong>{t('Video unavailable')}</strong>
          <span>{t(mediaError)}</span>
        </div>
      )}
    </div>
  )
}
