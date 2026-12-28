# MotionLab Product Specification

## Purpose

MotionLab is a local-first browser tool for turning ordinary videos into measurable physics experiments. It gives students, educators, hobbyists, and practical experimenters a transparent path from source footage to calibrated coordinates, motion data, graphs, and exports.

The analysis workspace is the product. MotionLab should feel like a compact engineering instrument: dark, precise, information-dense, and understandable without decorative dashboard content.

MotionLab v1.0.0 is the completed scope of Phases 1–13. Later work is normal post-release product development. Product guidance, local-first privacy, examples, accessibility, error recovery, release media, and public documentation are part of the shipped product rather than future concepts.

## Current implemented scope

MotionLab currently imports local videos, provides timestamp-oriented transport controls, and supports editable manual Point, Line, and Angle annotations. Geometry is stored in native video pixels and associated with a bounded timestamp bucket. A video-scoped planar calibration defines real distance, unit, origin, and axis orientation. Valid calibration derives physical line lengths and Point world coordinates while angles remain in degrees.

Users can also create, select, rename, and intentionally delete multiple manual object tracks. Each track is an ordered time series of native-video positions with exact media anchor timestamps and fallback frame-bucket identity. Track Mark adds or corrects one sample per bucket, Track Edit moves the active current-frame sample, and visible trajectories support past/current, all-history, and current-only views. World positions are derived live from calibration rather than stored.

An experimental forward-only assisted tracker provides a productivity aid for semi-automatic tracking, not guaranteed fully automatic object tracking. It can use an explicit current-frame seed to propose later native-coordinate samples, performs bounded local template matching in a browser worker, displays suggestions with dashed/hollow non-confirmed styling, and stops on low confidence, ambiguity, invalid pixels, frame-identity repetition, video boundaries, or confirmed-sample conflicts. Suggestions remain transient until accepted or discarded. One acceptance creates ordinary `TrackSample`s as one undoable tracking-history mutation, so manual editing, calibration, kinematics, and synchronized graphs need no assisted-specific data model.

The active track has a readable right-side kinematics inspector for position, displacement from the previous valid sample, cumulative path distance, velocity, speed, and acceleration. On desktop, this independently scrollable control and numerical rail spans the full workspace height. A dedicated collapsible Analysis panel fills only the flexible left workspace column below the video/timeline. It compares dimensionally compatible Position (X/Y), Velocity (vx/vy/Speed), or Acceleration (ax/ay/|a|) sample series on a shared true-media-time domain. The selected family survives collapse/reopen. A continuous video playhead, transient time-only graph cursor, background timestamp seeking, and exact-anchor marker seeking synchronize the graph with the media without interpolating measurements. Analysis is physical when calibration exists and explicitly pixel-based otherwise.

Raw kinematics remains the default. A non-destructive Smoothed source evaluates timestamp-aware local quadratic fits at the genuine observation timestamps with selectable 5/7/9-sample neighborhoods; raw observations remain visible for comparison and no samples or gaps are created. Optional constant-velocity and constant-acceleration least-squares models operate on the selected raw or smoothed source. Model parameters and conservative fit metrics are descriptive derived results, and their sampled graph curves are presentation-only rather than observations.

An active model also exposes fit diagnostics derived at those same genuine observation timestamps. For each point, the residual is observed minus predicted position in the selected raw/smoothed and pixel/world analysis space. The inspector reports spatial RMSE, spatial MAE, maximum residual magnitude, mean signed X/Y residuals, and deterministic largest-deviation rankings. A Residuals graph provides magnitude and signed-component views with exact-anchor seeking; users review the corresponding video point and correct it through ordinary Tracking Edit or Delete. Conservative MAD flags are visual review cues only and never remove or reweight observations. A poor model can create large residuals even when the measurements are valid.

The Report workspace turns the current experiment state into a print-oriented document without scraping UI or changing scientific data. It supports optional title/author/date/course/instructor/description/discussion metadata, per-track inclusion, selected reusable motion/fit/residual graphs, optional observation tables, measurement summaries, current model diagnostics, and factual provenance. The browser print workflow produces PDF-ready output, and standalone HTML embeds all styles and generated SVG graphs for offline use without embedding the local video. Interpretation remains explicitly user-written.

Experiments can be downloaded as validated version-1 `.motionlab` JSON projects and reopened through explicit local-video relinking. A project stores scientifically relevant annotation, calibration, confirmed-track, and workspace metadata but never embeds video or transient Assisted Tracking state. Combined chronological CSV and human-readable JSON exports reuse the existing kinematics derivation, and the selected analysis graph can be exported as a standalone labeled SVG.

A compact **Getting started** guide now turns those capabilities into a visible task sequence. It derives a current action from loaded video, optional calibration, active track, and confirmed sample count; it does not own experiment state. The inspector prioritizes calibration, tracking, numerical outcomes, and annotations, while keyboard shortcuts, video metadata, exact timing caveats, and idle experimental assistance use progressive disclosure. Empty states explain both what is missing and the action that will make them useful.

First-run onboarding explains the local workflow and project/video boundary once per browser preference, while the persistent Help interface reopens onboarding and provides accurate keyboard shortcuts, experiment ideas, Privacy, and About/version information. The bundled constant-speed sample combines a separate synthetic WebM with an ordinary validated version-1 project and enters the same parser/relink/workspace pipeline as user experiments. No onboarding or Help preference enters scientific project state.

## Intended users

- Students performing mechanics experiments without specialist camera equipment.
- Educators demonstrating projectile, pendulum, bounce, jump, and ramp motion.
- Makers and experimenters who want inspectable measurements rather than opaque automated answers.
- Anyone who needs a free tool whose video does not leave their computer.

## Guided UX principles

- Keep one interface that is simple by default and detailed on demand; do not split the product into beginner and advanced modes.
- Keep the normal experiment path visible: import, optionally calibrate, create a track, mark positions, then inspect analysis.
- Treat calibration as an enhancement for physical units, never a blocker for pixel-based analysis.
- Keep manual tracking primary and Assisted Tracking visibly experimental and review-based.
- Prefer plain task language in the main workflow; keep codec, fallback timing, and other implementation detail available on demand.
- Derive guidance from existing domain state so it cannot disagree with or mutate the experiment.

## Typical workflow

1. Load a local video and inspect it with analysis-oriented playback controls.
2. Optionally calibrate real-world scale and define the coordinate system; continue in pixels otherwise.
3. Create a track for the object to measure.
4. Mark object positions manually or use experimental assisted tracking as a conservative accelerator.
5. Analyze synchronized graphs and numerical position, velocity, and acceleration results while correcting the track as needed.
6. Review a suitable fit and its residual evidence, assemble a report, then save or export the experiment.

Frame-local Point, Line, and Angle annotations remain directly available alongside this standard motion workflow.

## v1.0 capabilities

- Local video import, playback, timestamp seeking, approximate frame stepping, speed control, and video metadata.
- Scale, origin, axis-orientation, and coordinate-rotation calibration.
- Manual point tracking that always remains available and scientifically transparent.
- Optional browser-side assisted tracking with manual correction.
- Timestamp-based position, displacement, velocity, speed, and acceleration calculations.
- Video trajectory overlays, selectable graph series, numerical summaries, scientific CSV/JSON, graph SVG, and experiment-report export.
- First-run onboarding, contextual guidance, accurate shortcut help, experiment examples, a bundled sample experience, About, and Privacy information.

## Non-goals

- No backend, cloud media pipeline, user accounts, subscriptions, or paid service dependency.
- No social/video hosting features.
- No claim of frame-perfect access when browser decoding and source metadata cannot guarantee it.
- No opaque AI result that prevents a user from seeing or correcting the underlying measurements.
- No mobile-first editing experience in the initial product plan.

## Privacy and local-first philosophy

Imported files are represented with browser Object URLs and decoded locally by the browser. MotionLab does not upload source video or derived frames. Explicitly downloaded `.motionlab`, CSV, JSON, and SVG files are generated locally and remain under user control. MotionLab does not persist video in browser storage. Any future feature that would transmit user content requires an explicit product decision and would violate the current architecture.

The workspace requires no API keys, paid services, analytics or application server. The public landing page offers optional Vercel page views with consent. The interface supports English, Italian, Turkish, German, French and Spanish. A language change preserves the active experiment, its scientific values and file formats.

## Measurement assumptions

Current calibration uses one uniform scale for a two-dimensional scene plane. Supported units are millimeters, centimeters, meters, inches, and feet. It does not correct perspective, lens distortion, or depth. Measurements are most reliable when the calibration reference and analyzed motion occupy approximately the same plane; substantially different scene depths can introduce scale error.

## Manual tracking assumptions

Manual track samples use media timestamps as the source of truth. The current `timestamp-bucket-v1` identity uses the approximate 30 fps step duration to associate nearby timestamps while retaining the exact timestamp that anchored each sample. This is not a decoded frame number or a guarantee of exact adjacent-frame access. Re-marking the active track in the same bucket updates the existing native position and preserves its stable sample identity and original anchor.

Tracks are independent of frame-local Point annotations and scene calibration. Recalibration changes only derived world-coordinate displays; calibration reset returns tracks to native-pixel display. Live track, annotation, and calibration data is scoped to the selected video and persists only when the user explicitly downloads a `.motionlab` project.

## Assisted tracking assumptions

Assisted tracking is an experimental local-browser productivity aid for semi-automatic tracking, not an authoritative detector or guaranteed fully automatic object tracker. The intended workflow is: seed a target, generate suggestions, review them, accept them when correct, and manually reseed near the last reliable position if tracking is lost. The user selects one active track and explicitly seeds the physical point to measure. A grayscale recognition template surrounds that anchor, and its bounded multi-resolution base geometry scales from the native video's shorter dimension. Representative template/native-coverage/refinement values are 21/72/4 px at 720p, 33/108/6 px at 1080p, 43/144/8 px at 1440p, and 63/216/8 px at 2160p, with normal hard maxima of 65/256/8 px. The original seed template remains immutable. A separate current template may blend 10% of a newly observed patch only after a match satisfies stricter confidence, score, and ambiguity-margin gates; rejected or marginal frames cannot update it. The matched template displacement is applied to the previous physical anchor, so a distinctive edge inside the wider context never replaces the selected measurement point. The prototype tracks forward only and does not smooth observations, interpolate gaps, compensate for camera motion, or infer a missing target.

Match acceptance combines absolute normalized mean-absolute difference, separation from the representative of a genuinely separate spatial match basin, seed texture variance, and a search-boundary penalty. Nearby full-resolution hypothesis representatives are grouped with a resolution-aware native-pixel radius, and each basin keeps its best observed integer position rather than an averaged or predicted position. A low-confidence, ambiguous, missing, or out-of-range target is a recoverable miss: no sample is produced, reliable motion is projected to the following timestamp, and up to three progressively wider recovery attempts are allowed before the fourth consecutive miss stops with a reseeding message. Reacquisition resets normal geometry and leaves earlier missed timestamps empty. Invalid frame, worker, extraction, seed, and geometry states remain immediate hard failures. Existing confirmed frame identities are protected and never overwritten. Accepted suggestions lose their transient confidence/provenance and become ordinary timestamped native-coordinate samples; derived world coordinates and kinematics remain live projections.

The worker receives only the bounded template/search pixel regions needed for matching. Deterministic box averaging supports a large low-resolution search followed by exact one-pixel refinement around a bounded set of spatially distinct hypotheses. Once two visual observations exist, their real timestamp interval and native displacement provide a constant-velocity prediction for the next timestamp. The main pass centers on that prediction and expands its radius by 35% of projected motion plus 25% of template size, capped at 1.5× the base radius and 512 px. Only a low-confidence main pass triggers one wider same-frame corridor search between the previous observation and prediction, using the full projected-motion and template-size allowances with the same 512 px ceiling. This tolerates moderate acceleration or reversal without full-frame search and without changing confidence thresholds. If both passes are uncertain, recovery centers progressively expanded geometry on the projected location at approximately 1.35×, 1.7×, and 2.0×, still capped at 512 px. If the current template has adapted, recovery compares it with the immutable seed and rejects spatial disagreement rather than averaging positions. Predictions never become observations without successful image matching. No pixels, video, results, telemetry, or analytics leave the browser. The UI reports processed frames, elapsed run time, and average milliseconds per processed frame. No representative-video benchmark is claimed: measure a chosen clip by running assistance and reading the displayed metrics after a stop, failure, or completion.

Expected limitations include fast or sudden motion, severe motion blur, occlusion, significant rotation or scale change, abrupt lighting change, visually repetitive, ambiguous, or low-texture targets, motion beyond bounded search limits, and targets leaving the frame. These are known limits of the lightweight local template-matching approach rather than promises of fully automatic detection. Recovery is deliberately manual: review and accept reliable suggestions, correct or add a point, reseed near the last reliable position, and continue.

## Project and export assumptions

The version-1 project schema contains the original video name with optional duration and native dimensions, annotations and frame references, calibration and coordinate-axis metadata, confirmed tracks/samples, active-track identity, trail and mark-advance preferences, analysis mode/collapse state, media time, and an additive validated report section. The report section stores only user-authored metadata plus excluded-track, selected-graph, and observation-table preferences. It excludes derived summaries, graph data, fit results, residuals, Object URLs, video bytes, undo stacks, pointer drafts, worker execution, templates, predictions, diagnostics, unaccepted Assisted Tracking suggestions, Getting Started status, and inspector disclosure state. Pre-Phase-12 files without `report` normalize to default settings. Parsing remains read-then-validate; only a valid project can replace the live workspace.

Opening a project requires the user to select a local video. Filename, dimensions, and duration are compared when present. A mismatch is visible and can be rejected by choosing another video or explicitly accepted with an alignment warning. Validated project state initializes a newly mounted workspace atomically.

CSV is one chronological multi-track table. Native pixel coordinates are always present. Generic analysis columns are paired with explicit `position_space`, `position_unit`, `velocity_unit`, and `acceleration_unit` fields, so calibrated world values and uncalibrated pixel values are unambiguous. Missing derivatives are empty. Scientific JSON contains the same derived sample quantities plus calibration/annotation context but omits workspace-only metadata. CSV and scientific JSON remain based on confirmed observations and the unchanged raw kinematics path even when a derived scientific view is selected. Graph SVG reflects the current selected motion or residual visualization and excludes interactive chrome. Source, smoothing window, model, graph view, residual component, diagnostics, rankings, and outlier flags are session-derived and do not alter the version-1 project schema.

Experiment-report HTML is a separate presentation export. It consumes the selected report model, embeds styles and portable SVG graphs, includes no script or external runtime dependency, and never embeds video. Measurement summaries use the selected Raw/Smoothed analysis source consistently. Initial/final positions and cumulative path distance come from existing kinematics; average velocity is endpoint displacement divided by tracked duration, average speed is cumulative path distance divided by duration, and maxima select existing finite speed/acceleration samples. Missing science stays unavailable rather than falling back silently.

## Kinematics assumptions

Kinematics uses exact stored media timestamps and supports unequal spacing and skipped frames. Valid interior velocities use a non-uniform three-point centered derivative, while endpoints use a second-order one-sided derivative when three valid samples exist and a two-point secant when only two exist. Acceleration differentiates the derived velocity series at interior samples only; boundary acceleration is intentionally unavailable. Intervals at or below one microsecond are invalid and never produce infinite or non-finite UI values.

Raw analysis applies no smoothing or interpolation and preserves its Phase 5 behavior exactly. Numerical differentiation amplifies position noise, so manual velocity estimates can fluctuate and acceleration can be substantially noisier than tracked positions.

Optional smoothing selects the nearest available samples in real-time proximity (at least five, with a requested window of 5, 7, or 9), centers and normalizes time at each original observation, solves independent degree-2 least-squares fits for X and Y, and evaluates position plus analytic first/second derivatives only at that observation timestamp. Boundary neighborhoods may be asymmetric. Singular, near-zero-span, non-finite, or otherwise unusable windows produce a controlled unavailable state rather than a raw fallback disguised as smoothing. Smoothed displacement and cumulative distance are derived from the smoothed positions. Calibration is applied before smoothing so all quantities remain consistently in physical world space or explicit pixel space.

Constant-velocity and constant-acceleration models perform global least-squares fits over all usable selected-source positions using exact timestamps relative to a reported `t0`. Results include vector parameters, spatial RMSE, per-axis R² when the axis has non-zero variance, sample count, and observed time span. Undefined R² remains unavailable. Fits do not imply causation or measurement certainty, and model-rendering points never enter track state. Smoothing may make noisy motion easier to inspect but may also suppress genuine rapid changes; users should compare it with raw markers and judge model quality in experimental context.

Fit diagnostics evaluate that selected model at each selected-source observation. With residual components `dx = observed.x - predicted.x` and `dy = observed.y - predicted.y`, residual magnitude is `sqrt(dx² + dy²)`, spatial RMSE remains `sqrt(mean(dx² + dy²))`, spatial MAE is `mean(sqrt(dx² + dy²))`, and maximum residual is the largest magnitude. Largest deviations sort by descending magnitude with timestamp and stable sample identity as deterministic ties. Potential outliers require at least seven finite residual magnitudes and use a strict upper threshold of `median + 4 × 1.4826 × MAD`; zero/invalid MAD or smaller samples produce no flags. This rule is intentionally conservative, one-sided, and visual-only. Diagnostics recompute after source, model, tracking, or calibration changes and never mutate samples or select a scientific model on the user's behalf.
