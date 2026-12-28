import { useLanguage } from '../../i18n/LanguageProvider'
import type { AnnotationTool } from '../../annotations/types'
import type { TrackingMode } from '../../tracking/types'

const TOOLS: Array<{ tool: AnnotationTool; label: string; shortcut: string }> = [
  { tool: 'select', label: 'Select', shortcut: 'V' },
  { tool: 'point', label: 'Point', shortcut: 'P' },
  { tool: 'line', label: 'Line', shortcut: 'L' },
  { tool: 'angle', label: 'Angle', shortcut: 'A' },
]

interface AnnotationToolbarProps {
  activeTool: AnnotationTool
  enabled: boolean
  canUndo: boolean
  canRedo: boolean
  onToolChange: (tool: AnnotationTool) => void
  onUndo: () => void
  onRedo: () => void
  trackingMode: TrackingMode
  trackingEnabled: boolean
  onTrackMark: () => void
}

export function AnnotationToolbar({
  activeTool,
  enabled,
  canUndo,
  canRedo,
  onToolChange,
  onUndo,
  onRedo,
  trackingMode,
  trackingEnabled,
  onTrackMark,
}: AnnotationToolbarProps) {
  const { t } = useLanguage()
  return (
    <section className="annotation-toolbar" aria-label={t('Canvas tools')}>
      <div className="annotation-toolbar__tools">
        {TOOLS.map(({ tool, label, shortcut }) => (
          <button
            aria-pressed={activeTool === tool && trackingMode === 'idle'}
            className={`tool-button${activeTool === tool && trackingMode === 'idle' ? ' tool-button--active' : ''}`}
            disabled={!enabled}
            key={tool}
            onClick={() => onToolChange(tool)}
            title={t('{label} tool ({shortcut})', { label: t(label), shortcut })}
            type="button"
          >
            <span className={`tool-glyph tool-glyph--${tool}`} aria-hidden="true" />
            {t(label)}
            <kbd>{shortcut}</kbd>
          </button>
        ))}
        <button
          aria-pressed={trackingMode === 'mark'}
          className={`tool-button${trackingMode === 'mark' ? ' tool-button--active tool-button--tracking' : ''}`}
          disabled={!enabled || !trackingEnabled}
          onClick={onTrackMark}
          title={t('Track Mark mode (T)')}
          type="button"
        >
          <span className="tool-glyph tool-glyph--track" aria-hidden="true" />
          {t('Track')}
          <kbd>T</kbd>
        </button>
      </div>

      <p className="annotation-toolbar__hint">
        {trackingMode === 'mark'
          ? t('Click to mark or replace the active track sample')
          : trackingMode === 'edit'
            ? t('Drag the active track sample on the current frame')
            : trackingMode === 'seed'
              ? t('Click the target to seed forward assisted tracking')
            : activeTool === 'select'
          ? t('Select geometry or drag a control point')
          : activeTool === 'point'
            ? t('Click to place a point')
            : activeTool === 'line'
              ? t('Click two endpoints · Esc cancels')
              : t('Click arm, vertex, arm · Esc cancels')}
      </p>

      <div className="annotation-toolbar__history">
        <button
          aria-label={t('Undo annotation change')}
          disabled={!canUndo}
          onClick={onUndo}
          title={t('Undo annotation change (Ctrl/Cmd+Z)')}
          type="button"
        >
          ↶
        </button>
        <button
          aria-label={t('Redo annotation change')}
          disabled={!canRedo}
          onClick={onRedo}
          title={t('Redo annotation change (Ctrl/Cmd+Shift+Z)')}
          type="button"
        >
          ↷
        </button>
      </div>
    </section>
  )
}
