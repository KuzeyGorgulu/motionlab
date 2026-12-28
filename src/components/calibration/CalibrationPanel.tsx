import { useLanguage } from '../../i18n/LanguageProvider'
import type { FormEvent } from 'react'

import {
  calibrationPixelDistance,
  unitsPerPixel,
} from '../../calibration/model'
import { formatMeasurementValue } from '../../calibration/measurement'
import {
  DISTANCE_UNITS,
  DISTANCE_UNIT_LABELS,
  type Calibration,
  type CalibrationMode,
  type DistanceUnit,
} from '../../calibration/types'

interface CalibrationPanelProps {
  calibration: Calibration | null
  mode: CalibrationMode
  selectedReferenceCount: number
  knownDistanceInput: string
  unit: DistanceUnit
  error: string | null
  onKnownDistanceChange: (value: string) => void
  onUnitChange: (unit: DistanceUnit) => void
  onBeginScale: () => void
  onConfirmScale: () => void
  onUpdateMeasurement: () => void
  onBeginOrigin: () => void
  onBeginXAxis: () => void
  onCancel: () => void
  onReset: () => void
}

function DistanceFields({
  value,
  unit,
  onValueChange,
  onUnitChange,
}: {
  value: string
  unit: DistanceUnit
  onValueChange: (value: string) => void
  onUnitChange: (unit: DistanceUnit) => void
}) {
  const { t } = useLanguage()
  return (
    <div className="calibration-fields">
      <label>
        <span>{t('Known distance')}</span>
        <input
          inputMode="decimal"
          min="0"
          onChange={(event) => onValueChange(event.currentTarget.value)}
          step="any"
          type="number"
          value={value}
        />
      </label>
      <label>
        <span>{t('Unit')}</span>
        <select
          onChange={(event) => onUnitChange(event.currentTarget.value as DistanceUnit)}
          value={unit}
        >
          {DISTANCE_UNITS.map((distanceUnit) => (
            <option key={distanceUnit} value={distanceUnit}>
              {distanceUnit} — {t(DISTANCE_UNIT_LABELS[distanceUnit])}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export function CalibrationPanel({
  calibration,
  mode,
  selectedReferenceCount,
  knownDistanceInput,
  unit,
  error,
  onKnownDistanceChange,
  onUnitChange,
  onBeginScale,
  onConfirmScale,
  onUpdateMeasurement,
  onBeginOrigin,
  onBeginXAxis,
  onCancel,
  onReset,
}: CalibrationPanelProps) {
  const { t } = useLanguage()
  const handleSubmit = (
    event: FormEvent<HTMLFormElement>,
    action: () => void,
  ) => {
    event.preventDefault()
    action()
  }

  const isCapturing = mode !== 'idle'

  return (
    <section className="inspector__section calibration-panel" id="calibration-panel">
      <div className="inspector__heading-row">
        <h2>{t('Calibration')}</h2>
        <span className={calibration === null ? 'calibration-status' : 'calibration-status calibration-status--active'}>
          {calibration === null ? t('Optional') : t('Ready')}
        </span>
      </div>

      <p className="calibration-intro">
        {calibration === null
          ? t('Optional — convert pixel measurements to real-world units. Pixel analysis is still available.')
          : t('Physical measurements are active in {unit}.', { unit: calibration.unit })}
      </p>

      {mode === 'scale-points' && (
        <div className="calibration-task" role="status">
          <strong>{t('Set scale reference')}</strong>
          <span>
            {selectedReferenceCount === 0
              ? t('Click reference point A on the video.')
              : t('Point A set. Click reference point B.')}
          </span>
          <button onClick={onCancel} type="button">{t('Cancel')}</button>
        </div>
      )}

      {mode === 'scale-values' && (
        <form className="calibration-form" onSubmit={(event) => handleSubmit(event, onConfirmScale)}>
          <p>{t('Reference A → B selected. Enter its real distance.')}</p>
          <DistanceFields
            onUnitChange={onUnitChange}
            onValueChange={onKnownDistanceChange}
            unit={unit}
            value={knownDistanceInput}
          />
          <div className="calibration-form__actions">
            <button className="calibration-action calibration-action--primary" type="submit">{t('Confirm')}</button>
            <button className="calibration-action" onClick={onCancel} type="button">{t('Cancel')}</button>
          </div>
        </form>
      )}

      {mode === 'origin' && (
        <div className="calibration-task" role="status">
          <strong>{t('Set world origin')}</strong>
          <span>{t('Click the video point that should become (0, 0).')}</span>
          <button onClick={onCancel} type="button">{t('Cancel')}</button>
        </div>
      )}

      {mode === 'x-axis' && (
        <div className="calibration-task" role="status">
          <strong>{t('Set positive X')}</strong>
          <span>{t('Click a point in the positive X direction from the origin.')}</span>
          <button onClick={onCancel} type="button">{t('Cancel')}</button>
        </div>
      )}

      {error !== null && <p className="calibration-error" role="alert">{t(error)}</p>}

      {!isCapturing && calibration === null && (
        <>
          <p className="calibration-empty">
            {t('Add a scale by marking a known length in the scene and entering its real distance.')}
          </p>
          <button className="calibration-action calibration-action--primary calibration-action--wide" onClick={onBeginScale} type="button">
            {t('Create calibration')}
          </button>
        </>
      )}

      {!isCapturing && calibration !== null && (
        <>
          <dl className="calibration-summary">
            <div>
              <dt>{t('Scale reference')}</dt>
              <dd>{formatMeasurementValue(calibration.knownDistance)} {calibration.unit} = {calibrationPixelDistance(calibration).toFixed(1)} px</dd>
            </div>
            <div>
              <dt>{t('Scale factor')}</dt>
              <dd>{formatMeasurementValue(unitsPerPixel(calibration))} {calibration.unit}/px</dd>
            </div>
            <div>
              <dt>{t('Origin')}</dt>
              <dd>({calibration.origin.x.toFixed(1)}, {calibration.origin.y.toFixed(1)}) px · {calibration.originSource === 'custom' ? t('custom') : t('point A')}</dd>
            </div>
            <div>
              <dt>{t('Positive X')}</dt>
              <dd>({calibration.xAxis.x.toFixed(3)}, {calibration.xAxis.y.toFixed(3)}) · {calibration.axisSource === 'custom' ? t('custom') : 'A → B'}</dd>
            </div>
            <div>
              <dt>{t('Positive Y')}</dt>
              <dd>{t('90° counterclockwise from +X')}</dd>
            </div>
          </dl>

          <form className="calibration-form calibration-form--edit" onSubmit={(event) => handleSubmit(event, onUpdateMeasurement)}>
            <DistanceFields
              onUnitChange={onUnitChange}
              onValueChange={onKnownDistanceChange}
              unit={unit}
              value={knownDistanceInput}
            />
            <button className="calibration-action calibration-action--wide" type="submit">{t('Update distance / unit')}</button>
          </form>

          <div className="calibration-actions-grid">
            <button className="calibration-action" onClick={onBeginOrigin} type="button">{t('Set origin')}</button>
            <button className="calibration-action" onClick={onBeginXAxis} type="button">{t('Set X axis')}</button>
            <button className="calibration-action" onClick={onBeginScale} type="button">{t('New reference')}</button>
            <button className="calibration-action calibration-action--danger" onClick={onReset} type="button">{t('Reset')}</button>
          </div>
          <p className="calibration-assumption">
            {t('Uniform planar scale. Measurements at different scene depths may be inaccurate.')}
          </p>
        </>
      )}
    </section>
  )
}
