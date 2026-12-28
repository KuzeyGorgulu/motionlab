import { InlineMessage } from '../../i18n/InlineMessage'
import { LanguageSelector, useLanguage } from '../../i18n/LanguageProvider'
import type { Translate } from '../../i18n/translate'
import { useState } from 'react'

import { ProductDialog } from './ProductDialog'

function onboardingSteps(t: Translate) {
  return [
    {
      title: t('Welcome to MotionLab'),
      label: t('Welcome'),
      body: (
        <>
          <p id="onboarding-description">
            {t('MotionLab turns motion in a local video into inspectable measurements, graphs, model fits, residual diagnostics, and experiment reports.')}
          </p>
          <div className="onboarding-highlight">
            <strong>{t('Your video stays local')}</strong>
            <span>{t('MotionLab processes selected videos in this browser. No account, upload, or API key is required.')}</span>
          </div>
        </>
      ),
    },
    {
      title: t('A clear experiment workflow'),
      label: t('Workflow'),
      body: (
        <>
          <p>{t('Move through the experiment at your own pace. Calibration is optional; uncalibrated analysis remains available in pixels.')}</p>
          <ol className="onboarding-workflow" aria-label={t('MotionLab workflow')}>
            {['Import', 'Calibrate', 'Track', 'Analyze', 'Fit', 'Report'].map((step) => (
              <li key={step}>{t(step)}</li>
            ))}
          </ol>
          <p className="product-dialog__note">{t('Tracking observations stay editable, and derived results update from those confirmed points.')}</p>
        </>
      ),
    },
    {
      title: t('Controls stay close to the work'),
      label: t('Controls'),
      body: (
        <>
          <ul className="onboarding-list">
            <li><strong>{t('Timeline and transport')}</strong><span>{t('Play, seek, and step through the video approximately one frame at a time.')}</span></li>
            <li><strong>{t('Annotations')}</strong><span>{t('Use Point, Line, and Angle tools for frame-associated measurements.')}</span></li>
            <li><strong>{t('Tracking')}</strong><span>{t('Create a track, then mark the same physical point across video positions.')}</span></li>
            <li><strong>{t('Keyboard')}</strong><span><InlineMessage source="Press {element} at any time to review the available shortcuts."><kbd>?</kbd></InlineMessage></span></li>
          </ul>
        </>
      ),
    },
    {
      title: t('Projects store analysis, not video'),
      label: t('Local files'),
      body: (
        <>
          <p>
            <InlineMessage source="A {element} project stores annotations, calibration, confirmed tracks, workspace settings, and report preferences. It never embeds the original video."><code>.motionlab</code></InlineMessage>
          </p>
          <div className="onboarding-highlight">
            <strong>{t('Plan to relink')}</strong>
            <span>{t('When you reopen a saved project, select its source video again so MotionLab can restore the workspace locally.')}</span>
          </div>
          <p className="product-dialog__note">{t('You can reopen this guide later from Help.')}</p>
        </>
      ),
    },
  ] as const
}

interface OnboardingDialogProps {
  onDismiss: () => void
}

export function OnboardingDialog({ onDismiss }: OnboardingDialogProps) {
  const { t } = useLanguage()
  const steps = onboardingSteps(t)
  const [stepIndex, setStepIndex] = useState(0)
  const step = steps[stepIndex]!
  const isLastStep = stepIndex === steps.length - 1

  return (
    <ProductDialog
      className="product-dialog--onboarding"
      descriptionId={stepIndex === 0 ? 'onboarding-description' : undefined}
      footer={(
        <>
          <button className="button button--secondary" onClick={onDismiss} type="button">{t('Skip')}</button>
          <div className="product-dialog__footer-actions">
            {stepIndex > 0 && (
              <button
                className="button button--secondary"
                onClick={() => setStepIndex((current) => current - 1)}
                type="button"
              >
                {t('Back')}
              </button>
            )}
            <button
              className="button button--primary"
              data-dialog-initial-focus
              onClick={() => {
                if (isLastStep) onDismiss()
                else setStepIndex((current) => current + 1)
              }}
              type="button"
            >
              {isLastStep ? t('Start exploring') : t('Next')}
            </button>
          </div>
        </>
      )}
      onClose={onDismiss}
      title={step.title}
    >
      <div className="onboarding-progress" aria-label={t('Step {number} of {total}', { number: stepIndex + 1, total: steps.length })}>
        {steps.map((item, index) => (
          <span
            className={index === stepIndex ? 'onboarding-progress__step onboarding-progress__step--active' : 'onboarding-progress__step'}
            key={item.label}
          >
            <i aria-hidden="true" />
            {item.label}
          </span>
        ))}
      </div>
      <div className="onboarding-content" key={stepIndex}>{step.body}</div>
      <LanguageSelector />
    </ProductDialog>
  )
}
