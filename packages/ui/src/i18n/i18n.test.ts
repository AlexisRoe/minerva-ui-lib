import { describe, expect, it, vi } from 'vitest'
import { createI18n } from './index.ts'
import { uiEn } from './ui.en.ts'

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
    const de = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'de' })
    expect(de.t('field.errorPrefix', { ns: 'ui' })).toBe(uiEn.field.errorPrefix)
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

  describe('with a language loaded on demand', () => {
    const en = { app: { hello: 'Hello' } }

    it('loads it once, when it is first used', async () => {
      const de = vi.fn(async () => ({ default: { app: { hello: 'Hallo' } } }))
      const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'en', resources: { en, de } })
      expect(i18n.t('hello')).toBe('Hello')
      expect(de).not.toHaveBeenCalled()
      await i18n.changeLanguage('de')
      expect(i18n.t('hello')).toBe('Hallo')
      expect(i18n.t('field.errorPrefix', { ns: 'ui' })).toBe(uiEn.field.errorPrefix)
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
