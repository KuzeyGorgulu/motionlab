import { InlineMessage } from '../../i18n/InlineMessage'
import { useLanguage } from '../../i18n/LanguageProvider'
import { useState } from 'react'

import { EXPERIMENT_EXAMPLES, SHORTCUT_GROUPS } from '../../product/content'
import {
  MOTIONLAB_GITHUB_URL,
  MOTIONLAB_LIVE_URL,
  MOTIONLAB_RELEASE,
} from '../../product/version'
import { ProductDialog } from './ProductDialog'

export type HelpTopic = 'overview' | 'shortcuts' | 'examples' | 'privacy' | 'about'

const TOPICS: ReadonlyArray<{ id: HelpTopic; label: string }> = [
  { id: 'overview', label: 'Help' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'examples', label: 'Examples' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'about', label: 'About' },
]

interface HelpCenterProps {
  initialTopic: HelpTopic
  sampleError: string | null
  sampleLoading: boolean
  onClose: () => void
  onOpenOnboarding: () => void
  onTrySample: () => Promise<boolean>
}

function HelpOverview({ onOpenOnboarding }: { onOpenOnboarding: () => void }) {
  const { t } = useLanguage()
  return (
    <section className="help-section" aria-labelledby="help-overview-title">
      <h2 id="help-overview-title">{t('From video to report')}</h2>
      <p>{t('Use the visible Getting started panel in the workspace for the next task in your current experiment.')}</p>
      <ol className="help-workflow">
        {['Import', 'Calibrate', 'Track', 'Analyze', 'Fit', 'Report'].map((step) => <li key={step}>{t(step)}</li>)}
      </ol>
      <button className="button button--secondary" onClick={onOpenOnboarding} type="button">
        {t('Reopen getting-started tour')}
      </button>
      <div className="help-callout">
        <strong>{t('Need a first experiment?')}</strong>
        <span>{t('Open Examples for a bundled constant-speed sample and compact experiment ideas.')}</span>
      </div>
    </section>
  )
}

function KeyboardShortcuts() {
  const { t } = useLanguage()
  return (
    <section className="help-section" aria-labelledby="keyboard-shortcuts-title">
      <h2 id="keyboard-shortcuts-title">{t('Keyboard Shortcuts')}</h2>
      <p>{t('Shortcuts are ignored while focus is in a button, field, menu, or link.')}</p>
      <div className="shortcut-groups">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3>{t(group.title)}</h3>
            <dl className="shortcut-list shortcut-list--dialog">
              {group.items.map((item) => (
                <div key={item.keys}>
                  <dt><kbd>{t(item.keys)}</kbd></dt>
                  <dd>{t(item.description)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </section>
  )
}

function Examples({
  sampleError,
  sampleLoading,
  onTrySample,
}: Pick<HelpCenterProps, 'sampleError' | 'sampleLoading' | 'onTrySample'>) {
  const { t } = useLanguage()
  return (
    <section className="help-section" aria-labelledby="examples-title">
      <h2 id="examples-title">{t('Example Experiments')}</h2>
      <p>{t('These ideas use MotionLab’s existing measurement and analysis tools; they do not require a special analysis mode.')}</p>
      <div className="example-list">
        {EXPERIMENT_EXAMPLES.map((example) => (
          <article className={example.bundled ? 'example-card example-card--sample' : 'example-card'} key={example.id}>
            <header>
              <h3>{t(example.title)}</h3>
              {example.bundled && <span>{t('Bundled sample')}</span>}
            </header>
            <p>{t(example.demonstrates)}</p>
            <dl>
              <div><dt>{t('Try')}</dt><dd>{t(example.workflow)}</dd></div>
              <div><dt>{t('Inspect')}</dt><dd>{t(example.inspect)}</dd></div>
            </dl>
            {example.bundled && (
              <button
                className="button button--primary"
                disabled={sampleLoading}
                onClick={() => void onTrySample()}
                type="button"
              >
                {sampleLoading ? t('Loading sample…') : t('Open sample experiment')}
              </button>
            )}
          </article>
        ))}
      </div>
      {sampleError !== null && <p className="inline-error" role="alert">{t(sampleError)}</p>}
    </section>
  )
}

function Privacy() {
  const { t } = useLanguage()
  return (
    <section className="help-section" aria-labelledby="privacy-title">
      <h2 id="privacy-title">{t('Privacy')}</h2>
      <p>{t('MotionLab is local-first and does not require an account.')}</p>
      <ul className="help-fact-list">
        <li>{t('Selected videos are decoded and processed locally by this browser.')}</li>
        <li><InlineMessage source="{element} files contain project and analysis data, not the original video."><code>.motionlab</code></InlineMessage></li>
        <li>{t('Reopened projects require you to select the source video again.')}</li>
        <li>{t('Standalone HTML reports contain report content and SVG graphs, but never the source video.')}</li>
        <li>{t('The workspace includes no account system, telemetry, analytics, or application backend.')}</li>
        <li>{t('The public page uses Vercel Analytics only with permission.')}</li>
      </ul>
      <p className="product-dialog__note">
        {t('If you use a hosted copy, its hosting provider may keep standard requests for page assets. MotionLab does not send your selected video or experiment data with those requests.')}
      </p>
    </section>
  )
}

function About() {
  const { t } = useLanguage()
  return (
    <section className="help-section about-motionlab" aria-labelledby="about-title">
      <h2 id="about-title">{t('About MotionLab')}</h2>
      <p className="about-motionlab__version">MotionLab {MOTIONLAB_RELEASE}</p>
      <p>
        {t('MotionLab is a local-first browser tool for turning ordinary videos into measurable physics experiments.')}
      </p>
      <div className="about-motionlab__links">
        <a href={MOTIONLAB_GITHUB_URL} rel="noreferrer" target="_blank">{t('GitHub repository')}</a>
        <a href={MOTIONLAB_LIVE_URL} rel="noreferrer" target="_blank">{t('Live demo')}</a>
      </div>
      <p className="product-dialog__note">{t('Released under the MIT License. Scientific results remain dependent on calibration, camera geometry, timing, tracking quality, and model suitability.')}</p>
      <div className="about-motionlab__credit">
        <InlineMessage source="A {element} production">
          <img alt="Qzeybei" src="/qzeybei-logo.png" />
        </InlineMessage>
      </div>
    </section>
  )
}

export function HelpCenter({
  initialTopic,
  sampleError,
  sampleLoading,
  onClose,
  onOpenOnboarding,
  onTrySample,
}: HelpCenterProps) {
  const { t } = useLanguage()
  const [topic, setTopic] = useState<HelpTopic>(initialTopic)
  const title = topic === 'shortcuts'
    ? t('Keyboard Shortcuts')
    : topic === 'examples'
      ? t('Examples')
      : topic === 'privacy'
        ? t('Privacy')
        : topic === 'about'
          ? t('About MotionLab')
          : t('Help')

  return (
    <ProductDialog className="product-dialog--help" onClose={onClose} title={title}>
      <div className="help-layout">
        <nav aria-label={t('Help topics')} className="help-nav">
          {TOPICS.map((item) => (
            <button
              aria-current={topic === item.id ? 'page' : undefined}
              key={item.id}
              onClick={() => setTopic(item.id)}
              type="button"
            >
              {t(item.label)}
            </button>
          ))}
        </nav>
        <div className="help-content">
          {topic === 'overview' && <HelpOverview onOpenOnboarding={onOpenOnboarding} />}
          {topic === 'shortcuts' && <KeyboardShortcuts />}
          {topic === 'examples' && (
            <Examples
              onTrySample={async () => {
                const opened = await onTrySample()
                if (opened) onClose()
                return opened
              }}
              sampleError={sampleError}
              sampleLoading={sampleLoading}
            />
          )}
          {topic === 'privacy' && <Privacy />}
          {topic === 'about' && <About />}
        </div>
      </div>
    </ProductDialog>
  )
}
