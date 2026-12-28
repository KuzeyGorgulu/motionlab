import { useLanguage } from '../../i18n/LanguageProvider'
import { DisclosureSection } from './DisclosureSection'
import { SHORTCUT_GROUPS } from '../../product/content'

export function ShortcutHelp() {
  const { t } = useLanguage()
  return (
    <section className="inspector__section inspector__section--disclosure">
      <DisclosureSection title={t('Keyboard shortcuts')} summary={t('Fast controls')}>
        <dl className="shortcut-list">
          {SHORTCUT_GROUPS.flatMap((group) => group.items).map((item) => (
            <div key={item.keys}>
              <dt><kbd>{t(item.keys)}</kbd></dt>
              <dd>{t(item.description)}</dd>
            </div>
          ))}
        </dl>
        <p className="inspector__note">
          {t('Shortcuts pause while focus is inside a button, field, menu, or link.')}
        </p>
      </DisclosureSection>
    </section>
  )
}
