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
})
