import { useLanguage } from '../../i18n/LanguageProvider'
import { formatAnalysisNumber } from '../../analysis/format'
import { createReportGraphSvg } from '../../export/reportHtml'
import {
  REPORT_GRAPH_TYPES,
  type ExperimentReport,
  type ReportGraphType,
  type ReportMetadata,
  type ReportProjectState,
  type ReportTrack,
} from '../../report/types'
import type { Track } from '../../tracking/types'
import { formatTimestamp } from '../../video/timing'

interface ReportWorkspaceProps {
  report: ExperimentReport
  reportState: ReportProjectState
  tracks: readonly Track[]
  onBack: () => void
  onExportHtml: () => void
  onReportStateChange: (state: ReportProjectState) => void
}

const GRAPH_LABELS: Record<ReportGraphType, string> = {
  'position-x': 'Position X vs Time',
  'position-y': 'Position Y vs Time',
  speed: 'Speed vs Time',
  'acceleration-magnitude': 'Acceleration Magnitude vs Time',
  'observed-vs-fitted': 'Observed vs Fitted Motion',
  'residual-magnitude': 'Residual Magnitude vs Time',
  'residual-x': 'X Residual vs Time',
  'residual-y': 'Y Residual vs Time',
}

function value(number: number | null, unit = ''): string {
  return number === null || !Number.isFinite(number)
    ? '—'
    : `${formatAnalysisNumber(number)}${unit === '' ? '' : ` ${unit}`}`
}

function vector(
  quantity: { x: number; y: number; magnitude: number } | null,
  unit: string,
): string {
  return quantity === null
    ? '—'
    : `(${value(quantity.x, unit)}, ${value(quantity.y, unit)}) · |r| ${value(quantity.magnitude, unit)}`
}

function MetadataEditor({
  metadata,
  onChange,
}: {
  metadata: ReportMetadata
  onChange: (metadata: ReportMetadata) => void
}) {
  const { t } = useLanguage()
  const field = (key: keyof ReportMetadata, nextValue: string) => {
    onChange({ ...metadata, [key]: nextValue })
  }
  return (
    <fieldset className="report-config__group">
      <legend>{t('Experiment metadata')}</legend>
      <label>{t('Experiment title')}<input maxLength={240} onChange={(event) => field('title', event.target.value)} value={metadata.title} /></label>
      <label>{t('Author')}<input maxLength={160} onChange={(event) => field('author', event.target.value)} value={metadata.author} /></label>
      <label>{t('Date')}<input maxLength={40} onChange={(event) => field('date', event.target.value)} type="date" value={metadata.date} /></label>
      <label>{t('Course / class')}<input maxLength={160} onChange={(event) => field('course', event.target.value)} value={metadata.course} /></label>
      <label>{t('Instructor')}<input maxLength={160} onChange={(event) => field('instructor', event.target.value)} value={metadata.instructor} /></label>
      <label>{t('Short description')}<textarea maxLength={4000} onChange={(event) => field('description', event.target.value)} rows={4} value={metadata.description} /></label>
      <label>{t('Discussion / Notes')}<textarea maxLength={20000} onChange={(event) => field('notes', event.target.value)} rows={7} value={metadata.notes} /></label>
      <small>{t('Interpretation remains yours; MotionLab does not generate scientific conclusions.')}</small>
    </fieldset>
  )
}

function ReportConfiguration({
  reportState,
  tracks,
  onChange,
}: {
  reportState: ReportProjectState
  tracks: readonly Track[]
  onChange: (state: ReportProjectState) => void
}) {
  const { t } = useLanguage()
  const preferences = reportState.preferences
  const toggleListValue = <T extends string>(
    values: readonly T[],
    item: T,
    included: boolean,
  ): T[] => included
    ? [...values.filter((value) => value !== item), item]
    : values.filter((value) => value !== item)
  const updatePreferences = (
    next: Partial<ReportProjectState['preferences']>,
  ) => onChange({
    ...reportState,
    preferences: { ...preferences, ...next },
  })

  return (
    <aside className="report-config" aria-label={t('Report configuration')}>
      <MetadataEditor
        metadata={reportState.metadata}
        onChange={(metadata) => onChange({ ...reportState, metadata })}
      />
      <fieldset className="report-config__group">
        <legend>{t('Included tracks')}</legend>
        {tracks.length === 0 ? (
          <p>{t('No tracks are available yet. Return to Analysis and create a track to add report content.')}</p>
        ) : tracks.map((track) => {
          const included = !preferences.excludedTrackIds.includes(track.id)
          return (
            <label className="report-check" key={track.id}>
              <input
                checked={included}
                onChange={(event) => updatePreferences({
                  excludedTrackIds: toggleListValue(
                    preferences.excludedTrackIds,
                    track.id,
                    !event.target.checked,
                  ),
                })}
                type="checkbox"
              />
              <span className="track-color" style={{ backgroundColor: track.color }} />
              {track.name}
            </label>
          )
        })}
      </fieldset>
      <fieldset className="report-config__group">
        <legend>{t('Included graphs')}</legend>
        {REPORT_GRAPH_TYPES.map((type) => (
          <label className="report-check" key={type}>
            <input
              checked={preferences.includedGraphs.includes(type)}
              onChange={(event) => updatePreferences({
                includedGraphs: REPORT_GRAPH_TYPES.filter((candidate) =>
                  candidate === type
                    ? event.target.checked
                    : preferences.includedGraphs.includes(candidate)),
              })}
              type="checkbox"
            />
            {t(GRAPH_LABELS[type])}
          </label>
        ))}
        <small>{t('Fit and residual graphs appear only when the selected model is available for a track.')}</small>
      </fieldset>
      <fieldset className="report-config__group">
        <legend>{t('Observation tables')}</legend>
        {tracks.length === 0 ? (
          <p>{t('No tracks are available yet. Create a track and confirm observations before adding a table.')}</p>
        ) : tracks.map((track) => (
          <label className="report-check" key={track.id}>
            <input
              checked={preferences.observationTableTrackIds.includes(track.id)}
              onChange={(event) => updatePreferences({
                observationTableTrackIds: toggleListValue(
                  preferences.observationTableTrackIds,
                  track.id,
                  event.target.checked,
                ),
              })}
              type="checkbox"
            />
            {track.name}
          </label>
        ))}
      </fieldset>
    </aside>
  )
}

function Facts({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="report-facts">
      {rows.map(([label, content]) => (
        <div key={label}><dt>{label}</dt><dd>{content}</dd></div>
      ))}
    </dl>
  )
}

function MeasurementSummary({ track }: { track: ReportTrack }) {
  const { t } = useLanguage()
  const summary = track.measurementSummary
  return (
    <section className="report-subsection">
      <h3>{t('Measurement Summary')}</h3>
      <Facts rows={[
        [t('Initial position'), vector(summary.initialPosition, track.positionUnit)],
        [t('Final position'), vector(summary.finalPosition, track.positionUnit)],
        [t('Displacement'), vector(summary.displacement, track.positionUnit)],
        [t('Total path distance'), value(summary.totalPathDistance, track.positionUnit)],
        [t('Average velocity X'), value(summary.averageVelocityX, track.velocityUnit)],
        [t('Average velocity Y'), value(summary.averageVelocityY, track.velocityUnit)],
        [t('Average speed'), value(summary.averageSpeed, track.velocityUnit)],
        [t('Maximum speed'), value(summary.maximumSpeed, track.velocityUnit)],
        [t('Maximum acceleration'), value(summary.maximumAccelerationMagnitude, track.accelerationUnit)],
      ]} />
    </section>
  )
}

function ModelFitSummary({ track }: { track: ReportTrack }) {
  const { t } = useLanguage()
  const fit = track.modelFit
  if (fit === null) return null
  return (
    <section className="report-subsection">
      <h3>{t('Model Fit')}</h3>
      <p className="report-model-name"><strong>{t(fit.name)}</strong></p>
      <div className="report-equations">
        <code>{fit.equations[0]}</code><code>{fit.equations[1]}</code>
      </div>
      <Facts rows={[
        ...fit.parameters.map((parameter): [string, string] => [
          parameter.label,
          value(parameter.value, parameter.unit),
        ]),
        [t('Samples'), String(fit.sampleCount)],
        [t('Analyzed span'), value(fit.timeSpan, 's')],
        ['R² X', value(fit.rSquaredX)],
        ['R² Y', value(fit.rSquaredY)],
        ['RMSE', value(fit.rmse, track.positionUnit)],
        [t('Spatial MAE'), value(fit.mae, track.positionUnit)],
        [t('Maximum deviation'), value(fit.maximumDeviation, track.positionUnit)],
        [t('Mean X residual'), value(fit.meanResidualX, track.positionUnit)],
        [t('Mean Y residual'), value(fit.meanResidualY, track.positionUnit)],
      ]} />
    </section>
  )
}

function PotentialDeviations({ track }: { track: ReportTrack }) {
  const { t } = useLanguage()
  if (track.potentialDeviations.length === 0) return null
  return (
    <section className="report-subsection">
      <h3>{t('Potential Deviations')}</h3>
      <p className="report-caution">
        {t('Potential deviations detected statistically. They are not automatically classified as measurement errors.')}
      </p>
      <div className="report-table-scroll">
        <table className="report-table">
          <thead><tr><th>{t('Time')}</th><th>{t('|Residual|')}</th><th>{t('Residual X')}</th><th>{t('Residual Y')}</th></tr></thead>
          <tbody>{track.potentialDeviations.map((deviation) => (
            <tr key={deviation.sampleId}>
              <td>{formatTimestamp(deviation.time)}</td>
              <td>{value(deviation.residualMagnitude, track.positionUnit)}</td>
              <td>{value(deviation.residualX, track.positionUnit)}</td>
              <td>{value(deviation.residualY, track.positionUnit)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  )
}

function ReportGraphs({ track }: { track: ReportTrack }) {
  const { language, t } = useLanguage()
  const graphs = track.graphs.flatMap((graph) => {
    const svg = createReportGraphSvg(graph, track, language)
    return svg === null ? [] : [{ graph, svg }]
  })
  if (graphs.length === 0) return null
  return (
    <section className="report-subsection report-graphs">
      <h3>{t('Graphs')}</h3>
      {graphs.map(({ graph, svg }) => (
        <figure key={graph.type}>
          <figcaption>{t(graph.title)}</figcaption>
          <div aria-label={t('{track} {title} graph', { track: track.name, title: t(graph.title) })} dangerouslySetInnerHTML={{ __html: svg }} />
        </figure>
      ))}
    </section>
  )
}

function ObservationTable({ track }: { track: ReportTrack }) {
  const { t } = useLanguage()
  if (!track.includeObservationTable) return null
  const withFit = track.modelFit !== null
  return (
    <section className="report-subsection report-observations">
      <h3>{t('Observations')}</h3>
      <p>{t('Position')} {track.positionUnit} {t('· Velocity')} {track.velocityUnit} {t('· Acceleration')} {track.accelerationUnit}</p>
      <div className="report-table-scroll">
        <table className="report-table">
          <thead><tr><th>{t('Time (s)')}</th><th>X</th><th>Y</th><th>vx</th><th>vy</th><th>{t('Speed')}</th><th>ax</th><th>ay</th><th>|a|</th>{withFit && <><th>{t('Pred. X')}</th><th>{t('Pred. Y')}</th><th>{t('Residual X')}</th><th>{t('Residual Y')}</th><th>{t('|Residual|')}</th></>}</tr></thead>
          <tbody>{track.observations.map((observation) => (
            <tr key={observation.sampleId}>
              <td>{value(observation.time)}</td><td>{value(observation.x)}</td><td>{value(observation.y)}</td><td>{value(observation.vx)}</td><td>{value(observation.vy)}</td><td>{value(observation.speed)}</td><td>{value(observation.ax)}</td><td>{value(observation.ay)}</td><td>{value(observation.accelerationMagnitude)}</td>
              {withFit && <><td>{value(observation.predictedX)}</td><td>{value(observation.predictedY)}</td><td>{value(observation.residualX)}</td><td>{value(observation.residualY)}</td><td>{value(observation.residualMagnitude)}</td></>}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  )
}

function ReportDocument({ report }: { report: ExperimentReport }) {
  const { t } = useLanguage()
  const course = [report.metadata.course, report.metadata.instructor]
    .filter((item) => item.trim() !== '').join(' · ')
  const calibration = report.calibration
  return (
    <article className="report-document" aria-label={t('Experiment report')}>
      <header className="report-document__header">
        <p className="report-document__brand">{t('MotionLab · Experiment Report')}</p>
        <h1>{report.displayTitle}</h1>
        <div className="report-document__byline">
          {report.metadata.author.trim() !== '' && <span>{report.metadata.author}</span>}
          {report.metadata.date.trim() !== '' && <span>{report.metadata.date}</span>}
          {course !== '' && <span>{course}</span>}
        </div>
      </header>

      {report.metadata.description.trim() !== '' && (
        <section className="report-section"><h2>{t('Description')}</h2><p className="report-prose">{report.metadata.description}</p></section>
      )}

      <section className="report-section">
        <h2>{t('Experiment Information')}</h2>
        <Facts rows={[
          [t('Video filename'), report.video.filename || '—'],
          [t('Video duration'), value(report.video.duration, 's')],
          [t('Video resolution'), report.video.width === null || report.video.height === null ? '—' : `${report.video.width} × ${report.video.height} px`],
          [t('Calibration'), calibration.calibrated ? t('Calibrated') : t('Not calibrated')],
          [t('Spatial unit'), calibration.unit],
          [t('Coordinate origin'), calibration.origin === null ? t('Native video coordinates') : `${value(calibration.origin.x, 'px')}, ${value(calibration.origin.y, 'px')} (${calibration.originSource === 'custom' ? t('custom') : t('reference A')})`],
          [t('X-axis orientation'), calibration.xAxis === null ? t('Video right (+X), video down (+Y)') : `(${value(calibration.xAxis.x)}, ${value(calibration.xAxis.y)}) ${t('in video coordinates')}`],
          [t('Analysis time range'), report.analysisTimeRange === null ? '—' : t('{start} to {end}', { start: value(report.analysisTimeRange.start, 's'), end: value(report.analysisTimeRange.end, 's') })],
        ]} />
      </section>

      <section className="report-section">
        <h2>{t('Tracks')}</h2>
        {report.tracks.length === 0 ? (
          <p className="report-empty">{t('No tracks are included. Select a track in Report configuration, or return to Analysis to create one.')}</p>
        ) : report.tracks.map((track) => (
          <article className="report-track" key={track.id}>
            <header>
              <span className="track-color" style={{ backgroundColor: track.color }} />
              <div>
                <h2>{track.name}</h2>
                <p>{track.observationCount} {t(track.observationCount === 1 ? 'observation ·' : 'observations ·')} {track.markerCount} {t(track.markerCount === 1 ? 'marker · first' : 'markers · first')} {value(track.firstObservationTime, 's')} {t('· last')} {value(track.lastObservationTime, 's')} {t('· span')} {value(track.trackedDuration, 's')}</p>
              </div>
            </header>
            {track.analysisAvailable
              ? <MeasurementSummary track={track} />
              : <p className="report-empty">{t(track.analysisUnavailableReason ?? 'Scientific analysis is unavailable for this track.')}</p>}
            <ModelFitSummary track={track} />
            <PotentialDeviations track={track} />
            <ReportGraphs track={track} />
            <ObservationTable track={track} />
          </article>
        ))}
      </section>

      {report.metadata.notes.trim() !== '' && (
        <section className="report-section"><h2>{t('Discussion / Notes')}</h2><p className="report-prose">{report.metadata.notes}</p></section>
      )}

      <section className="report-section report-provenance">
        <h2>{t('Analysis Information')}</h2>
        <Facts rows={[
          [t('MotionLab version'), report.provenance.motionLabVersion],
          [t('Report schema version'), String(report.provenance.reportSchemaVersion)],
          [t('Analysis source'), report.provenance.analysisSource.type === 'raw' ? t('Raw observations') : t('Smoothed ({count}-sample window)', { count: report.provenance.analysisSource.windowSize })],
          [t('Calibration unit'), report.provenance.calibrationUnit],
          [t('Calibration scale'), value(report.provenance.calibrationScale, `${report.provenance.calibrationUnit}/px`)],
          [t('Analyzed tracks'), String(report.provenance.analyzedTrackCount)],
          [t('Report generated'), report.provenance.generatedAt],
          [t('Source video'), report.provenance.sourceVideoFilename],
        ]} />
        <p className="report-provenance__note">{t('Measurements were derived from video-based tracking and may be affected by calibration, perspective, frame rate, tracking accuracy, and manual annotation error.')}</p>
      </section>
    </article>
  )
}

export function ReportWorkspace({
  report,
  reportState,
  tracks,
  onBack,
  onExportHtml,
  onReportStateChange,
}: ReportWorkspaceProps) {
  const { t } = useLanguage()
  return (
    <section className="report-workspace">
      <header className="report-toolbar">
        <div><span>{t('Report workspace')}</span><strong>{report.displayTitle}</strong></div>
        <div className="report-toolbar__actions">
          <button className="button button--secondary" onClick={onBack} type="button">{t('Back to analysis')}</button>
          <button className="button button--secondary" onClick={() => window.print()} type="button">{t('Print / Save PDF')}</button>
          <button className="button button--primary" onClick={onExportHtml} type="button">{t('Export Report · HTML')}</button>
        </div>
      </header>
      <div className="report-layout">
        <ReportConfiguration
          onChange={onReportStateChange}
          reportState={reportState}
          tracks={tracks}
        />
        <ReportDocument report={report} />
      </div>
    </section>
  )
}
