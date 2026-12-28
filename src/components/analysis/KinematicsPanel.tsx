import { useLanguage } from '../../i18n/LanguageProvider'
import { diagnostic, type Translate } from '../../i18n/translate'
import { formatAnalysisNumber } from '../../analysis/format'
import type {
  FitDiagnosticObservation,
  FitDiagnostics,
} from '../../analysis/fitDiagnostics'
import { kinematicsForSample } from '../../analysis/kinematics'
import type {
  AnalysisSource,
  KinematicSample,
  MotionModelFit,
  MotionModelFitResult,
  MotionModelType,
  TrackKinematics,
  VectorQuantity,
} from '../../analysis/types'
import type { Track, TrackSample } from '../../tracking/types'
import { formatTimestamp } from '../../video/timing'

interface KinematicsPanelProps {
  track: Track | null
  currentSample: TrackSample | null
  analysis: TrackKinematics | null
  analysisSource: AnalysisSource
  model: MotionModelType
  modelFitResult: MotionModelFitResult | null
  diagnostics: FitDiagnostics | null
  onSeekSample: (time: number) => void
}

function fitValue(t: Translate, value: number | null, unit = ''): string {
  if (value === null || !Number.isFinite(value)) return t('Unavailable')
  return `${formatAnalysisNumber(value)}${unit === '' ? '' : ` ${unit}`}`
}

function ModelFitSection({
  analysis,
  source,
  fit,
  diagnostics,
  currentSampleId,
  onSeekSample,
}: {
  analysis: TrackKinematics
  source: AnalysisSource
  fit: MotionModelFit
  diagnostics: FitDiagnostics
  currentSampleId: string | null
  onSeekSample: (time: number) => void
}) {
  const { t } = useLanguage()
  const selected = diagnostics.observations.find(
    (observation) => observation.sampleId === currentSampleId,
  ) ?? null
  return (
    <div className="kinematics-group kinematics-model-fit" data-testid="model-fit-summary">
      <h3>{t('Model fit')}</h3>
      <div className="kinematics-model-fit__identity">
        <strong>
          {fit.type === 'constant-velocity'
            ? t('Constant velocity fit')
            : t('Constant acceleration fit')}
        </strong>
        <span>{t('Source:')} {source.type === 'raw' ? t('Raw observations') : t('Smoothed analysis')}</span>
      </div>
      <div className="fit-diagnostics">
        <h4>{t('Fit diagnostics')}</h4>
        <dl className="kinematics-values kinematics-values--diagnostics">
          <div><dt>RMSE</dt><dd>{fitValue(t, diagnostics.summary.rmse, analysis.positionUnit)}</dd></div>
          <div><dt>MAE</dt><dd>{fitValue(t, diagnostics.summary.mae, analysis.positionUnit)}</dd></div>
          <div data-testid="fit-max-residual"><dt>{t('Max deviation')}</dt><dd>{fitValue(t, diagnostics.summary.maximumResidualMagnitude, analysis.positionUnit)}</dd></div>
          <div><dt>R² X</dt><dd>{fitValue(t, diagnostics.summary.rSquaredX)}</dd></div>
          <div><dt>R² Y</dt><dd>{fitValue(t, diagnostics.summary.rSquaredY)}</dd></div>
          <div><dt>{t('Samples')}</dt><dd>{diagnostics.summary.sampleCount}</dd></div>
          <div><dt>{t('Time span')}</dt><dd>{fitValue(t, diagnostics.summary.timeSpan, 's')}</dd></div>
        </dl>
        <p className="fit-diagnostics__definition">
          {t('MAE is the mean magnitude of position-space fit residuals.')}
        </p>
      </div>

      <div className="fit-deviations">
        <h4>{t('Largest deviations')}</h4>
        <ol>
          {diagnostics.rankedObservations.slice(0, 5).map((observation, index) => (
            <li key={observation.sampleId}>
              <button
                aria-label={t('Rank {rank}, {time}, fit residual {value}{warning}. Seek video.', {
                  rank: index + 1, time: formatTimestamp(observation.time),
                  value: formatAnalysisNumber(observation.residualMagnitude) + ' ' + analysis.positionUnit,
                  warning: observation.potentialOutlier ? t(', potential outlier') : '',
                })}
                aria-pressed={observation.sampleId === currentSampleId}
                className={observation.sampleId === currentSampleId ? 'fit-deviation fit-deviation--active' : 'fit-deviation'}
                onClick={() => onSeekSample(observation.time)}
                type="button"
              >
                <span>{index + 1}. {formatTimestamp(observation.time)}</span>
                <strong>{formatAnalysisNumber(observation.residualMagnitude)} {analysis.positionUnit}</strong>
                {observation.potentialOutlier && <small>{t('Potential outlier')}</small>}
              </button>
            </li>
          ))}
        </ol>
        {diagnostics.observations.some((observation) => observation.potentialOutlier) && (
          <p className="fit-deviations__caution">
            {t('A flagged observation deviates strongly from this model. Review the video before editing or deleting it; the model itself may be inappropriate.')}
          </p>
        )}
      </div>

      {selected !== null && (
        <SelectedFitObservation
          observation={selected}
          unit={analysis.positionUnit}
        />
      )}

      <details className="kinematics-fit-details">
        <summary>{t('Model parameters and residual detail')}</summary>
        <dl className="kinematics-values">
          {fit.type === 'constant-velocity' ? (
            <>
              <div><dt>vx</dt><dd>{fitValue(t, fit.vx, analysis.velocityUnit)}</dd></div>
              <div><dt>vy</dt><dd>{fitValue(t, fit.vy, analysis.velocityUnit)}</dd></div>
              <div><dt>{t('Speed')}</dt><dd>{fitValue(t, fit.speed, analysis.velocityUnit)}</dd></div>
            </>
          ) : (
            <>
              <div><dt>vx₀</dt><dd>{fitValue(t, fit.vx0, analysis.velocityUnit)}</dd></div>
              <div><dt>vy₀</dt><dd>{fitValue(t, fit.vy0, analysis.velocityUnit)}</dd></div>
              <div><dt>ax</dt><dd>{fitValue(t, fit.ax, analysis.accelerationUnit)}</dd></div>
              <div><dt>ay</dt><dd>{fitValue(t, fit.ay, analysis.accelerationUnit)}</dd></div>
              <div><dt>|a|</dt><dd>{fitValue(t, fit.accelerationMagnitude, analysis.accelerationUnit)}</dd></div>
            </>
          )}
          <div><dt>{t('Mean residual X')}</dt><dd>{fitValue(t, diagnostics.summary.meanResidualX, analysis.positionUnit)}</dd></div>
          <div><dt>{t('Mean residual Y')}</dt><dd>{fitValue(t, diagnostics.summary.meanResidualY, analysis.positionUnit)}</dd></div>
          <div><dt>{t('Residual median')}</dt><dd>{fitValue(t, diagnostics.residualMedian, analysis.positionUnit)}</dd></div>
          <div><dt>{t('Residual MAD')}</dt><dd>{fitValue(t, diagnostics.residualMad, analysis.positionUnit)}</dd></div>
        </dl>
      </details>
    </div>
  )
}

function SelectedFitObservation({
  observation,
  unit,
}: {
  observation: FitDiagnosticObservation
  unit: string
}) {
  const { t } = useLanguage()
  return (
    <div className="fit-observation" data-testid="selected-fit-observation">
      <div className="fit-observation__heading">
        <h4>{t('Selected deviation')}</h4>
        <span>{formatTimestamp(observation.time)}</span>
      </div>
      <dl>
        <div><dt>{t('Observed')}</dt><dd>x {fitValue(t, observation.observedX, unit)} · y {fitValue(t, observation.observedY, unit)}</dd></div>
        <div><dt>{t('Model')}</dt><dd>x {fitValue(t, observation.predictedX, unit)} · y {fitValue(t, observation.predictedY, unit)}</dd></div>
        <div><dt>{t('Fit residual')}</dt><dd>dx {fitValue(t, observation.residualX, unit)} · dy {fitValue(t, observation.residualY, unit)} · |r| {fitValue(t, observation.residualMagnitude, unit)}</dd></div>
      </dl>
    </div>
  )
}

function formatted(t: Translate, value: number | null, unit: string): string {
  return value === null || !Number.isFinite(value)
    ? t('Unavailable')
    : `${formatAnalysisNumber(value)} ${unit}`
}

function vectorRows(
  t: Translate,
  vector: VectorQuantity | null,
  unit: string,
  labels: readonly [string, string, string],
) {
  return (
    <>
      <div><dt>{t(labels[0])}</dt><dd>{formatted(t, vector?.x ?? null, unit)}</dd></div>
      <div><dt>{t(labels[1])}</dt><dd>{formatted(t, vector?.y ?? null, unit)}</dd></div>
      <div><dt>{t(labels[2])}</dt><dd>{formatted(t, vector?.magnitude ?? null, unit)}</dd></div>
    </>
  )
}

function PositionSection({
  analysis,
  sample,
}: {
  analysis: TrackKinematics
  sample: KinematicSample
}) {
  const { t } = useLanguage()
  return (
    <div className="kinematics-group">
      <h3>{t('Position')}</h3>
      <dl className="kinematics-values">
        <div><dt>{t('Timestamp')}</dt><dd>{formatTimestamp(sample.source.time)}</dd></div>
        <div>
          <dt>{t('Video point')}</dt>
          <dd>{sample.source.nativePosition.x.toFixed(1)}, {sample.source.nativePosition.y.toFixed(1)} px</dd>
        </div>
        <div><dt>x</dt><dd>{formatted(t, sample.position.x, analysis.positionUnit)}</dd></div>
        <div><dt>y</dt><dd>{formatted(t, sample.position.y, analysis.positionUnit)}</dd></div>
        <div><dt>|r|</dt><dd>{formatted(t, sample.positionMagnitude, analysis.positionUnit)}</dd></div>
      </dl>
    </div>
  )
}

function MotionSection({
  analysis,
  sample,
}: {
  analysis: TrackKinematics
  sample: KinematicSample
}) {
  const { t } = useLanguage()
  const displacement = sample.displacementFromPrevious
  return (
    <>
      <div className="kinematics-group">
        <h3>{t('Displacement & distance')}</h3>
        <dl className="kinematics-values">
          {vectorRows(t,
            displacement,
            analysis.positionUnit,
            ['Δx', 'Δy', '|Δr|'],
          )}
          <div>
            <dt>{t('Path total')}</dt>
            <dd>{formatted(t, sample.cumulativeDistance, analysis.positionUnit)}</dd>
          </div>
        </dl>
        {displacement === null && (
          <p className="kinematics-unavailable">{t('No valid previous interval for this sample.')}</p>
        )}
      </div>

      <div className="kinematics-group">
        <h3>{t('Velocity')}</h3>
        <dl className="kinematics-values">
          {vectorRows(t, sample.velocity, analysis.velocityUnit, ['vx', 'vy', 'Speed'])}
        </dl>
        {sample.velocity === null && (
          <p className="kinematics-unavailable">{t('At least two valid time-spaced samples are required.')}</p>
        )}
      </div>

      <div className="kinematics-group">
        <h3>{t('Acceleration')}</h3>
        <dl className="kinematics-values">
          {vectorRows(t, sample.acceleration, analysis.accelerationUnit, ['ax', 'ay', '|a|'])}
        </dl>
        {sample.acceleration === null && (
          <p className="kinematics-unavailable">{t('Unavailable at endpoints or without valid neighboring velocity samples.')}</p>
        )}
      </div>
    </>
  )
}

export function KinematicsPanel({
  track,
  currentSample,
  analysis,
  analysisSource,
  model,
  modelFitResult,
  diagnostics,
  onSeekSample,
}: KinematicsPanelProps) {
  const { t } = useLanguage()
  const sample =
    analysis === null
      ? null
      : kinematicsForSample(analysis, currentSample?.id ?? null)
  const positionUnit = analysis?.positionUnit ?? 'px'

  return (
    <section className="inspector__section kinematics-panel">
      <div className="inspector__heading-row">
        <h2>{t('Numerical inspector')}</h2>
        <span className={analysis?.space === 'world' ? 'analysis-space analysis-space--world' : 'analysis-space'}>
          {t(analysis?.space ?? 'idle')}
        </span>
      </div>

      {track === null ? (
        <div className="kinematics-empty">
          <strong>{t('No motion data yet')}</strong>
          <span>{t('Create a track in Tracking, then mark the object across several video positions.')}</span>
        </div>
      ) : track.samples.length === 0 ? (
        <div className="kinematics-empty">
          <strong>{t('No motion measurements yet')}</strong>
          <span>{t('Choose Mark point in Tracking and place the first point on the paused video.')}</span>
        </div>
      ) : analysis === null ? (
        <>
          <p className="kinematics-empty">
            {t('The selected derived analysis is unavailable. Switch to Raw to inspect confirmed observations.')}
          </p>
          {model !== 'none' && (
            <div className="kinematics-group kinematics-model-fit">
              <h3>{t('Model fit')}</h3>
              <p className="kinematics-unavailable" role="status">
                {modelFitResult !== null && !modelFitResult.ok
                  ? diagnostic(t, modelFitResult.message)
                  : t('Model fitting requires available analysis samples.')}
              </p>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="kinematics-track-title">
            <span className="track-color" style={{ backgroundColor: track.color }} />
            <strong>{track.name}</strong>
            <small>{analysis.samples.length} {t(analysis.samples.length === 1 ? 'valid sample ·' : 'valid samples ·')} {positionUnit}</small>
          </div>

          {sample === null ? (
            <div className="kinematics-current-empty">
              <strong>{t('No measurement at this video position')}</strong>
              <span>{t('Select a sample below or choose a marker in the Analysis graph.')}</span>
            </div>
          ) : (
            <div className="kinematics-current">
              <PositionSection analysis={analysis} sample={sample} />
              <MotionSection analysis={analysis} sample={sample} />
            </div>
          )}

          {model !== 'none' && (
            modelFitResult?.ok && diagnostics !== null ? (
              <ModelFitSection
                analysis={analysis}
                currentSampleId={currentSample?.id ?? null}
                diagnostics={diagnostics}
                fit={modelFitResult.fit}
                onSeekSample={onSeekSample}
                source={analysisSource}
              />
            ) : (
              <div className="kinematics-group kinematics-model-fit">
                <h3>{t('Model fit')}</h3>
                <p className="kinematics-unavailable" role="status">
                  {modelFitResult !== null && !modelFitResult.ok
                    ? diagnostic(t, modelFitResult.message)
                    : t('Model fitting requires available analysis samples.')}
                </p>
              </div>
            )
          )}

        </>
      )}
    </section>
  )
}
