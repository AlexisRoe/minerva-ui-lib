import { describe, expect, it } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { spokenText } from './spoken-text.ts'

const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'en' })
const spoken = (text: string, language = 'en'): string => spokenText(text, i18n.getFixedT(language, 'ui'))

describe('spokenText', () => {
  it('leaves an ordinary text as it is', () => {
    expect(spoken('Replies go to another domain')).toBe('Replies go to another domain')
    expect(spoken('')).toBe('')
  })

  it('names a hidden character instead of passing it on', () => {
    expect(spoken('a\u202Eb')).toBe('a [Hidden character: right-to-left override] b')
    expect(spoken('\u200Ba', 'de')).toMatch(/^\[.+\] a$/)
  })

  it('passes on nothing that nobody can see', () => {
    const hidden = ['\u0000', '\u2066', '\uD800', '\uFEFF', '\n']
    expect(spoken(hidden.join('a'))).not.toMatch(/[\p{Cc}\p{Cf}\p{Cs}]/u)
  })

  it('cuts a long text between two characters', () => {
    expect(spoken('a'.repeat(301))).toBe(`${'a'.repeat(300)}…`)
    expect(spoken('a'.repeat(300))).toBe('a'.repeat(300))
  })

  it('takes a value that is no string, from callers without types', () => {
    expect(spoken(undefined as unknown as string)).toBe('')
    expect(spoken(42 as unknown as string)).toBe('42')
  })
})
