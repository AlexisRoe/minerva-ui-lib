import { describe, expect, it, vi } from 'vitest'
import { createI18n } from './index.ts'
import { uiAr } from './ui.ar.ts'
import { uiDe } from './ui.de.ts'
import { uiEn } from './ui.en.ts'
import { uiEs } from './ui.es.ts'
import { uiFr } from './ui.fr.ts'
import { uiNl } from './ui.nl.ts'
import { uiPt } from './ui.pt.ts'
import { uiZh } from './ui.zh.ts'

/** Every text of a language by its key, such as `overlay.close`. */
function flat(strings: object, prefix = ''): Map<string, string> {
  return new Map(
    Object.entries(strings).flatMap(([key, value]) => (typeof value === 'string' ? [[prefix + key, value] as const] : [...flat(value, `${prefix}${key}.`)])),
  )
}

const placeholders = (text: string | undefined): string[] => [...(text ?? '').matchAll(/\{\{(.+?)\}\}/g)].map(([, name]) => name ?? '').sort()

describe('the strings of the library', () => {
  it.each([
    ['ar', uiAr],
    ['de', uiDe],
    ['es', uiEs],
    ['fr', uiFr],
    ['nl', uiNl],
    ['pt', uiPt],
    ['zh', uiZh],
  ])('have the same keys and placeholders in %s as in English', (_language, strings) => {
    const english = flat(uiEn)
    const translated = flat(strings)
    // A language may need more plural forms than English, such as `reports_many` in Spanish, or `chosen_zero` in Arabic.
    for (const [key, text] of english) {
      expect(translated.get(key)?.trim(), key).toBeTruthy()
      expect(placeholders(translated.get(key)), key).toEqual(placeholders(text))
    }
    const extra = [...translated.keys()].filter((key) => !english.has(key))
    expect(extra.every((key) => /_(zero|few|many|two)$/.test(key))).toBe(true)
  })

  it.each([
    ['de', 'Schließen', '1 Meldung', '2 Meldungen'],
    ['es', 'Cerrar', '1 aviso', '2 avisos'],
    ['fr', 'Fermer', '1 signalement', '2 signalements'],
    ['nl', 'Sluiten', '1 melding', '2 meldingen'],
    ['pt', 'Fechar', '1 denúncia', '2 denúncias'],
    ['zh', '关闭', '1次举报', '2次举报'],
  ])('are used in an app in %s, plurals included', (language, close, one, two) => {
    const i18n = createI18n({ languages: ['en', language], fallback: 'en', language })
    expect(i18n.t('overlay.close', { ns: 'ui' })).toBe(close)
    expect(i18n.t('activityCalendar.reports', { ns: 'ui', count: 1 })).toBe(one)
    expect(i18n.t('activityCalendar.reports', { ns: 'ui', count: 2 })).toBe(two)
  })

  it('has a form for a million in Spanish, which has its own plural', () => {
    const onMissingKey = vi.fn()
    const i18n = createI18n({ languages: ['es'], fallback: 'es', onMissingKey })
    expect(i18n.t('activityCalendar.reports', { ns: 'ui', count: 1_000_000 })).toBe('1000000 avisos')
    expect(onMissingKey).not.toHaveBeenCalled()
  })

  it('has all six plural forms in Arabic', () => {
    const onMissingKey = vi.fn()
    const i18n = createI18n({ languages: ['ar'], fallback: 'ar', onMissingKey })
    const counted = (key: string): string[] => [0, 1, 2, 3, 10, 11, 99, 100, 102].map((count) => i18n.t(key, { ns: 'ui', count }))
    expect(counted('activityCalendar.reports')).toEqual([
      'لا توجد بلاغات',
      '1 بلاغ',
      'بلاغان',
      '3 بلاغات',
      '10 بلاغات',
      '11 بلاغًا',
      '99 بلاغًا',
      '100 بلاغ',
      '102 بلاغ',
    ])
    expect(new Set(counted('security.hex.chosen')).size).toBe(9)
    expect(onMissingKey).not.toHaveBeenCalled()
  })

  // French counts 0 as singular, and European Portuguese does not. The spaces are those of Intl.
  it.each([
    ['es', '0 bytes elegidos', '1 byte elegido', '1.000.000 bytes elegidos'],
    ['fr', '0 octet choisi', '1 octet choisi', '1\u202f000\u202f000 octets choisis'],
    ['nl', '0 bytes gekozen', '1 byte gekozen', '1.000.000 bytes gekozen'],
    ['pt', '0 bytes escolhidos', '1 byte escolhido', '1\u00a0000\u00a0000 bytes escolhidos'],
    ['pt-PT', '0 bytes escolhidos', '1 byte escolhido', '1\u00a0000\u00a0000 bytes escolhidos'],
  ])('count nothing, one and a million in %s', (language, none, one, million) => {
    const onMissingKey = vi.fn()
    const i18n = createI18n({ languages: [language], fallback: language, onMissingKey })
    const counted = [0, 1, 1_000_000].map((count) => i18n.t('security.hex.chosen', { ns: 'ui', count }))
    expect(counted).toEqual([none, one, million])
    expect(onMissingKey).not.toHaveBeenCalled()
  })

  it('keep their own words for nothing in Chinese, which has one plural form', () => {
    const onMissingKey = vi.fn()
    const i18n = createI18n({ languages: ['zh', 'zh-TW'], fallback: 'zh', onMissingKey })
    expect(new Intl.PluralRules('zh').resolvedOptions().pluralCategories).toEqual(['other'])
    expect([0, 1, 1_000_000].map((count) => i18n.t('activityCalendar.reports', { ns: 'ui', count }))).toEqual(['没有举报', '1次举报', '1000000次举报'])
    for (const language of ['zh', 'zh-TW'])
      expect(i18n.getFixedT(language, 'ui')('security.hex.chosen', { count: 1_000_000 })).toMatch(/^已选择1,000,000个字节$/)
    expect(onMissingKey).not.toHaveBeenCalled()
  })

  it('are Simplified and full-width in Chinese, and never call something safe', () => {
    for (const [key, text] of flat(uiZh)) {
      const words = text.replace(/\{\{.+?\}\}/g, '')
      expect(words, key).not.toMatch(/[,.:;?!"'()]/)
      // Of characters with two shapes, such as 们 and 們, only the Simplified one.
      expect(words, key).not.toMatch(/[個們這來為時間頁將請選擇顯項關閉檢過號碼無連結複製數據圖錯誤載開啟郵機會後點]/u)
      expect(words, key).not.toMatch(/安全|放心|无害|可信/)
      // Polite throughout.
      expect(words, key).not.toMatch(/你/)
    }
  })

  it.each([
    ['pt-PT', 'Fechar'],
    ['fr-CA', 'Fermer'],
    ['de-AT', 'Schließen'],
    ['en-GB', 'Close'],
    ['zh-Hans', '关闭'],
    ['zh-CN', '关闭'],
    ['zh-TW', '关闭'],
    ['zh-HK', '关闭'],
    // Not translated yet.
    ['sv', 'Close'],
  ])('are found for the language of an app: %s', (language, close) => {
    const i18n = createI18n({ languages: [language], fallback: language })
    expect(i18n.t('overlay.close', { ns: 'ui' })).toBe(close)
    expect(i18n.language).toBe(language)
  })
})

describe('createI18n', () => {
  it('ships the ui namespace and keeps the app namespace as default', () => {
    const i18n = createI18n({ languages: ['en'], fallback: 'en', resources: { en: { app: { hello: 'Hello' } } } })
    expect(i18n.t('field.errorPrefix', { ns: 'ui' })).toBe(uiEn.field.errorPrefix)
    expect(i18n.t('hello')).toBe('Hello')
  })

  it('returns a new instance every time', () => {
    const a = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'en' })
    const b = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'de' })
    expect(a).not.toBe(b)
    expect(a.language).toBe('en')
    expect(b.language).toBe('de')
  })

  it('falls back for an unsupported language and for library strings not yet translated', () => {
    const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'fr' })
    expect(['en', 'de']).toContain(i18n.language)
    const sv = createI18n({ languages: ['en', 'sv'], fallback: 'en', language: 'sv' })
    expect(sv.t('field.errorPrefix', { ns: 'ui' })).toBe(uiEn.field.errorPrefix)
  })

  it('reports missing keys, so tests can fail on them', () => {
    const onMissingKey = vi.fn()
    const i18n = createI18n({ languages: ['en'], fallback: 'en', onMissingKey })
    i18n.t('nope')
    expect(onMissingKey).toHaveBeenCalledWith('en', 'app', 'nope')
  })

  it('refuses a fallback that is not a supported language', () => {
    expect(() => createI18n({ languages: ['de'], fallback: 'en' })).toThrow(/fallback "en"/)
  })

  it.each([
    [['fr', 'de-AT', 'en'], 'de'],
    [['DE'], 'de'],
    [['fr'], 'en'],
  ])('starts in the first supported language of a browser set to %j', (languages, expected) => {
    vi.stubGlobal('navigator', { languages })
    expect(createI18n({ languages: ['en', 'de'], fallback: 'en' }).language).toBe(expected)
    vi.unstubAllGlobals()
  })

  it.each([
    [['fr-CA', 'en'], 'fr'],
    [['nl-BE'], 'nl'],
    [['pt-BR'], 'pt'],
    [['zh-CN'], 'zh'],
    [['zh-Hans-CN'], 'zh'],
    [['zh-TW'], 'zh'],
    [['sv-SE'], 'en'],
  ])('starts in the language of the library for a browser set to %j', (languages, expected) => {
    vi.stubGlobal('navigator', { languages })
    expect(createI18n({ languages: ['en', 'fr', 'nl', 'pt', 'zh'], fallback: 'en' }).language).toBe(expected)
    vi.unstubAllGlobals()
  })

  it('writes the texts of the app for Portugal when the language is pt', () => {
    const app = {
      total: '{{value, number}}',
      day: '{{value, datetime}}',
      mails_one: '{{count}} mensagem',
      mails_other: '{{count}} mensagens',
      mails_many: '{{count}} de mensagens',
    }
    const i18n = createI18n({ languages: ['en', 'pt'], fallback: 'en', language: 'en', resources: { en: { app }, pt: { app } } })
    expect(i18n.t('total', { value: 1_234_567.5 })).toBe('1,234,567.5')
    void i18n.changeLanguage('pt')
    const number = new Intl.NumberFormat('pt-PT').format(1_234_567.5)
    expect(number).not.toBe(new Intl.NumberFormat('pt').format(1_234_567.5))
    expect(i18n.t('total', { value: 1_234_567.5 })).toBe(number)
    expect(i18n.getFixedT('pt')('total', { value: 1_234_567.5 })).toBe(number)
    expect(i18n.t('mails', { count: 0 })).toBe('0 mensagens')
    // The app still reads the code it gave.
    expect(i18n.language).toBe('pt')
  })

  describe('with a language loaded on demand', () => {
    const en = { app: { hello: 'Hello' } }

    it('loads it once, when it is first used', async () => {
      const de = vi.fn(async () => ({ default: { app: { hello: 'Hallo' } } }))
      const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'en', resources: { en, de } })
      expect(i18n.t('hello')).toBe('Hello')
      expect(de).not.toHaveBeenCalled()
      await i18n.changeLanguage('de')
      expect(i18n.t('hello')).toBe('Hallo')
      expect(i18n.t('field.errorPrefix', { ns: 'ui' })).toBe(uiDe.field.errorPrefix)
      await i18n.changeLanguage('en')
      await i18n.changeLanguage('de')
      expect(de).toHaveBeenCalledTimes(1)
    })

    it('starts in it, once it has loaded', async () => {
      const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'de', resources: { en, de: async () => ({ app: { hello: 'Hallo' } }) } })
      await vi.waitFor(() => expect(i18n.hasLoadedNamespace('app')).toBe(true))
      expect(i18n.t('hello')).toBe('Hallo')
    })

    it('falls back and says so when it cannot be loaded', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      const de = () => Promise.reject(new Error('offline'))
      const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'en', resources: { en, de } })
      await i18n.changeLanguage('de')
      expect(i18n.t('hello')).toBe('Hello')
      expect(log).toHaveBeenCalledWith(expect.stringContaining('"de" could not be loaded'), expect.any(Error))
      log.mockRestore()
    })
  })
})
