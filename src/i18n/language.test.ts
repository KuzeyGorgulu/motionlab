import { describe, expect, it } from 'vitest'
import italian from './it.json'
import turkish from './tr.json'
import german from './de.json'
import french from './fr.json'
import spanish from './es.json'
import { isLanguage, pathLanguage, preferredLanguage } from './language'
import { diagnostic, translator } from './translate'
import { metadata } from './metadata'

describe('interface language', () => {
  it('honors explicit choices, regional tags and ordered browser fallbacks', () => {
    expect(preferredLanguage('en', ['it-IT'])).toBe('en')
    expect(preferredLanguage('tr', ['en-US'])).toBe('tr')
    expect(preferredLanguage('corrupt', ['nl', 'IT-ch'])).toBe('it')
    expect(preferredLanguage(null, ['tr-TR'])).toBe('tr')
    expect(preferredLanguage(null, ['nl-NL', 'ja'])).toBe('en')
    expect(preferredLanguage(null, [])).toBe('en')
    expect(isLanguage('constructor')).toBe(false)
    expect(pathLanguage('/it/')).toBe('it')
    expect(pathLanguage('/it/private')).toBeUndefined()
    expect(metadata('tr', 'landing').canonical).toBe('https://motionlab.qzeybei.com/tr')
  })

  it('keeps catalogs complete with matching interpolation fields', () => {
    const fields = (text: string) => text.match(/\{\w+\}/g)?.sort() ?? []
    for (const catalog of [italian, turkish, german, french, spanish]) {
      expect(Object.keys(catalog).sort()).toEqual(Object.keys(italian).sort())
      for (const [key, value] of Object.entries(catalog)) {
        expect(value.trim(), key).not.toBe('')
        expect(fields(value), key).toEqual(fields(key))
      }
    }
  })

  it.each(['de', 'fr', 'es'] as const)('resolves %s routes and distinguishes scalar and vector quantities', code => {
    expect(preferredLanguage(code, ['en'])).toBe(code)
    expect(preferredLanguage(null, ['ja', code.toUpperCase(), 'en'])).toBe(code)
    expect(pathLanguage('/' + code + '/index.html')).toBe(code)
    expect(pathLanguage('/' + code + '/private')).toBeUndefined()
    const t = translator(code)
    expect(t('Speed')).not.toBe(t('Velocity'))
    expect(t('Total path distance')).not.toBe(t('Displacement'))
  })

  it('covers inline translation calls and product content', () => {
    const sources = import.meta.glob<string>([
      '../components/**/*.tsx', '../App.tsx', './metadata.ts', './translate.ts',
      '../export/{graphSvg,reportHtml}.ts', '../project/videoRelink.ts',
    ], { eager: true, query: '?raw', import: 'default' })
    const missing: string[] = []
    for (const [file, source] of Object.entries(sources)) {
      for (const [, key] of source.matchAll(/(?:\bt\('|<InlineMessage source=")([^'"]+)['"]/g)) {
        if (!Object.hasOwn(italian, key!)) missing.push(file + ' ' + key)
      }
    }
    expect(missing).toEqual([])
  })

  it('uses English fallback and interpolates values exactly once', () => {
    const t = translator('tr')
    expect(t('A new English message')).toBe('A new English message')
    expect(t('Local video: {name}', { name: 'Speed {name} $&.mp4' }))
      .toBe('Yerel video: Speed {name} $&.mp4')
    expect(t('Speed')).not.toBe(t('Velocity'))
    expect(diagnostic(t, 'Not enough samples for this model. At least 3 valid observations are required.'))
      .toContain('3 geçerli gözlem')
    expect(diagnostic(translator('it'), 'MotionLab project version 0 is not supported. Existing work is safe.'))
      .toContain('Versione 0')
  })
})
