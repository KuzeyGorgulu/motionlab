# International release notes

## Audit before implementation

The clean baseline was 49dc8d1. The v1.0.0 scientific workspace was followed by a public landing page, CI and responsive changes, a demo and landing-only Vercel Analytics. Node 24.19 ran 369 Vitest checks across 48 files and 25 Playwright Chromium workflows successfully. Strict project typecheck and the Vite production build passed. No lint script is defined.

React 19 and Vite 7 share one client entry across two HTML documents. The landing page hydrates React markup produced by a post-build Vite SSR script. Vite and Vercel route /app to a separate empty shell. Only English titles and descriptions existed. The site lacked canonicals, localized versions, social metadata, a sitemap and crawler instructions. The README's analytics description lagged the latest commit.

App owns file selection, project validation and relinking, bundled sample loading and product dialogs. A local Object URL keys VideoWorkspace. Hooks isolate playback, canvas interaction, separate annotation and tracking histories, calibration and worker-assisted proposals. Pure TypeScript derives kinematics from native observations, exact anchor times and optional coplanar scale. Smoothing, fitting and residuals feed SVG plots and a lazy report view. Project v1, raw CSV and JSON, and portable SVG and HTML are separate boundaries.

The main risks are remounting the workspace, stale translated errors, changing data or numeric conventions, losing text in compact CSS grids, SSR hydration mismatches and exposing private experiment data. Copy spans JSX, content lists, workflow selectors, hook and worker errors, chart data and report templates. Keep domain values stable and translate at render time. Reuse static rendering for public languages and retain the shared workspace URL. Keep workspace telemetry disabled under AGENTS.md.

## Implementation and coverage

React context sits above the existing application. It passes down a stable translation function for the selected language. No locale is part of a React workspace key. English source strings double as fallback messages, so a missing translation displays English. Named placeholders allow reordering and are substituted once. Inline elements use React children. No translated HTML is executed.

I evaluated react-i18next for namespaces, asynchronous catalogs, plural forms and detection. These three locales fit in two small JSON catalogs. Direct lookup also works in the existing build-time renderer and pure export functions without another runtime, global language instance or hydration loading state. Both catalogs are shipped together in a cacheable chunk of about 36 kB gzip for immediate switching. Revisit lazy loading and a fuller pluralization library if the locale set grows.

- On / and /app, an explicit selector preference wins over the ordered browser language list. Regional tags use the base language. English is the final fallback. A direct /it or /tr link chooses that version for the visit. Localized links to /app carry a lang query parameter. Only a manual choice writes motionlab.language.v1. Browser storage failures leave the selector usable. A root visit hydrates the English HTML before switching, so a brief English render is possible.
- Landing copy, navigation, onboarding, help and examples, dialogs, video controls, project relinking, calibration, annotations, tracking, assistance, model fits, diagnostics, graphs, reports, downloads, errors and accessible descriptions are localized. Machine symbols, units, timestamps, numeric strings, keyboard chords, names, entered report text and bundled project data stay intact. Existing demonstration media remain in their original language.
- Data files use the same v1 parser and raw export code. The visible report, print content, embedded and standalone SVG, and offline HTML use the selected language. No translated data is stored in annotations or measurements. Some pre-existing numeric error strings are recognized in src/i18n/translate.ts. Update those tests if the source diagnostics change.
- The bundled recorder-generated WebM can expose an indefinite duration until playback reaches the end. A localized hint explains why assisted Start is unavailable. Once duration is known, seek to a confirmed point to seed the tracker. Frame stepping remains approximate.

## Search and hosting

The public HTML at /, /it and /tr has translated visible content, title, description, lang, Open Graph fields, self-canonical URLs and reciprocal alternates including x-default. The build uses the production domain supplied for this release. Static output serves crawlers and link previews without requiring them to run React. Language switches update the address with replaceState and retain the query and fragment. The shared /app shell is noindex,follow and excluded from the sitemap. It is crawlable so the robots directive can be read. Its title and description change on the client. Keep that shell and its bookmarks independent of the public entry pages.

No new environment variables, credentials, framework, backend or dependency are required. Run the normal build and serve dist using vercel.json. Other hosts must resolve the localized and app paths to their corresponding index.html files. Before changing domains, update the production origin in src/i18n/metadata.ts, the live URL in src/product/version.ts and the documentation and tests.

After a separately approved deployment, the site owner can complete the following checks.

1. Verify that the three public URLs return successful localized HTML without redirects to another language. Check /app, /robots.txt and /sitemap.xml. Use [Google’s localized page guidance](https://developers.google.com/search/docs/specialty/international/localized-versions) to validate reciprocal links.
2. Add motionlab.qzeybei.com as a domain property in [Google Search Console](https://support.google.com/webmasters/answer/9008080). Publish the exact DNS TXT value issued by Google, verify ownership and leave the record in place. Submit https://motionlab.qzeybei.com/sitemap.xml and inspect each canonical URL.
3. In [Bing Webmaster Tools](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b), import the verified Search Console property or complete Bing’s ownership challenge. Confirm the sitemap is present and inspect the same URLs. Search engine inclusion and rankings are outside the build.

## Analytics boundary and event proposal

The existing Vercel integration only runs on the production origin. The public footer checkbox stores affirmative permission locally. No script is requested before opt-in, on local previews, or with Do Not Track or Global Privacy Control. Withdrawal clears consent and the beforeSend filter checks it for each subsequent event. The filter accepts only known landing paths, removes URL parameters and fragments, and drops custom events. The hosting provider still receives ordinary requests. Permission for public page views does not authorize workspace tracking. Confirm Web Analytics remains enabled in the Vercel project. After release, check a consenting visit and a refusal in separate browser profiles. Opt-in counts will be lower and subject to selection bias. Start a new comparison period.

AGENTS.md prohibits adding telemetry. No product events run in the workspace. The following proposal is exercised only against an in-memory test sink in src/product/productEvents.test.ts. Its typed implementation in docs/product-events.ts has no vendor, network client, persistent IDs or app imports at runtime. Only a validated language, event name and optional listed category can reach that sink. A distinct in-memory operation token prevents duplicate delivery during repeated initialization or rendering. Never reuse a project ID or a media reference for this purpose.

| Proposed event | Eligible success boundary | Optional category |
| --- | --- | --- |
| app_opened | Workspace has mounted once per document | |
| language_changed | User commits a different interface language | |
| video_loaded | Browser decodes usable local video metadata and any relink is accepted | local, sample, relinked |
| calibration_completed | User commits a validated new calibration | |
| tracking_started | First manual observation is committed or a seeded assisted run actually starts | manual, assisted |
| suggestions_accepted | One or more proposals enter confirmed tracking history atomically | |
| analysis_ready | First usable derived analysis with sufficient confirmed observations per source and workspace | raw, smoothed |
| graph_viewed | User opens a nonempty rendered series family | position, velocity, acceleration, residuals |
| export_generated | Successful generation and browser download handoff | csv, json, svg, html, motionlab |

There is no definitive manual tracking finish action. Export generation cannot establish that a disk write or print succeeded. Suppress cancellations, failures, empty plots, rerenders, restored-state side effects and replay of pre-consent actions. Never include user identifiers, media, filenames, track names, values, project content, free-form error messages or URLs. These aggregate events could estimate feature adoption. They cannot establish individual retention, educational use or causation.

[Vercel’s plan comparison](https://vercel.com/docs/analytics/limits-and-pricing) lists page views on Hobby and reserves custom events for paid tiers. Reusing the installed package would have low maintenance overhead if an eligible plan already existed. [PostHog](https://posthog.com/pricing) lists a free monthly allowance of one million analytics events. It could handle this volume, but introduces another processor, configuration and SDK or request maintenance. A future decision to permit product telemetry would require a policy change, separate opt-in and privacy review, explicit provider configuration, and live validation of network payloads. Disable autocapture, replay, person profiling and persistent identifiers. No new provider has been configured or contacted by MotionLab.

## Adding a language

1. Add its base language tag, native name, public path and Open Graph locale in src/i18n/language.ts. Copy a catalog to src/i18n/<code>.json. Translate values only. Preserve every named placeholder, mathematical symbol and dimensional unit. Include singular and plural forms appropriate to the language.
2. Import the catalog and register it in src/i18n/translate.ts. Add the language to the parity and browser test cases. Add direct and trailing-slash rewrites in vercel.json. The selector, Vite routing, build loop, sitemap and alternate links use the language registry.
3. Check a production preview, including no-script public HTML, accessibility names, long errors, small screens, exported graphs, reports and scientific data. Run npm test, npm run typecheck, npm run build, npm run test:e2e and git diff --check. Have a fluent physics educator review terminology before release.

## Verification after implementation

The Italian and Turkish catalogs each have 745 entries. The English messages are the source. No dependencies were added. On this Windows machine, npm.cmd was used because PowerShell blocks npm.ps1. Vite and Chromium verification ran outside the filesystem sandbox after esbuild could not resolve vite.config.ts inside it.

| Check | Baseline | After changes |
| --- | --- | --- |
| npm test | 369 passed in 48 files | 379 passed in 51 files |
| npm run typecheck | Passed | Passed |
| npm run build | Passed | Passed with three prerendered pages |
| npm run test:e2e | 25 passed | 33 passed |
| git diff --check | Clean working tree | Passed |

New tests cover catalog parity, placeholders and fallback, language priority and blocked storage, server HTML, hydration, search metadata, five viewport widths from 320 to 1440 pixels, playback and media identity, decimal calibration updates, stable fit output, CSV units, localized HTML and SVG, assisted suggestion acceptance and undo, consent, browser privacy signals and the proposed event sink. Existing tests cover manual tracking, project relinking, scientific calculations and export compatibility. The browser suite uses Chromium and synthetic local footage. Other browser engines, fluent educator review, hosted rewrites, real analytics ingestion and indexing remain unverified. No deployment or remote changes were performed.

## Files in this change

### Added

- `docs/INTERNATIONALIZATION.md`
- `docs/product-events.ts`
- `e2e/internationalization.spec.ts`
- `src/components/landing/AnalyticsPreference.tsx`
- `src/i18n/InlineMessage.tsx`
- `src/i18n/LanguageProvider.tsx`
- `src/i18n/it.json`
- `src/i18n/language.test.ts`
- `src/i18n/language.ts`
- `src/i18n/metadata.ts`
- `src/i18n/tr.json`
- `src/i18n/translate.ts`
- `src/product/landingAnalytics.test.ts`
- `src/product/landingAnalytics.ts`
- `src/product/productEvents.test.ts`

### Modified

- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/PRODUCT_SPEC.md`
- `docs/ROADMAP.md`
- `scripts/prerender-landing.mjs`
- `src/App.tsx`
- `src/annotations/render.ts`
- `src/calibration/render.ts`
- `src/components/EmptyWorkspace.tsx`
- `src/components/analysis/AnalysisPanel.tsx`
- `src/components/analysis/KinematicsGraph.tsx`
- `src/components/analysis/KinematicsPanel.tsx`
- `src/components/annotations/AnnotationCanvas.tsx`
- `src/components/annotations/AnnotationInspector.tsx`
- `src/components/annotations/AnnotationToolbar.tsx`
- `src/components/calibration/CalibrationPanel.tsx`
- `src/components/guidance/GettingStartedPanel.tsx`
- `src/components/guidance/ShortcutHelp.tsx`
- `src/components/landing/LandingPage.css`
- `src/components/landing/LandingPage.tsx`
- `src/components/landing/ProductDemo.tsx`
- `src/components/product/HelpCenter.tsx`
- `src/components/product/OnboardingDialog.tsx`
- `src/components/product/ProductDialog.tsx`
- `src/components/project/ProjectOpenButton.tsx`
- `src/components/project/ProjectRelinkWorkspace.tsx`
- `src/components/project/VideoRelinkWarning.tsx`
- `src/components/project/WorkspaceFileActions.tsx`
- `src/components/report/ReportWorkspace.tsx`
- `src/components/tracking/AssistedTrackingControls.tsx`
- `src/components/tracking/AssistedTrackingNotice.tsx`
- `src/components/tracking/TrackingPanel.tsx`
- `src/components/video/TransportControls.tsx`
- `src/components/video/VideoImportButton.tsx`
- `src/components/video/VideoInspector.tsx`
- `src/components/video/VideoStage.tsx`
- `src/components/video/VideoWorkspace.tsx`
- `src/entry-server.tsx`
- `src/export/graphSvg.ts`
- `src/export/reportHtml.test.ts`
- `src/export/reportHtml.ts`
- `src/main.tsx`
- `src/product/version.ts`
- `src/project/videoRelink.ts`
- `src/routing.ts`
- `src/styles.css`
- `src/ux/workflowGuidance.ts`
- `vercel.json`
- `vite.config.ts`
