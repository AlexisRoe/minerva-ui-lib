import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { i18nFor, longer } from '../apps/docs/.storybook/languages.ts'
import { describeBuild, readBuild } from '../apps/docs/.storybook/version.ts'

describe('the language switch', () => {
  it('makes words longer and keeps placeholders', () => {
    expect(longer('Close')).toBe('[Clóosée]')
    expect(longer('{{count}} reports')).toBe('[{{count}} réepóorts]')
  })

  it('has a longer text for every one of the library, and still fills in numbers', () => {
    const { t } = i18nFor('en-XA')
    expect(t('ui:overlay.close')).toBe('[Clóosée]')
    expect(t('ui:activityCalendar.reports', { count: 2 })).toBe('[2 réepóorts]')
  })

  it('falls back to English, and still fails on a missing text', () => {
    expect(i18nFor('xx').t('ui:overlay.close')).toBe('Close')
    expect(() => i18nFor('en').t('ui:nothing')).toThrow('Missing translation "ui:nothing"')
  })
})

describe('the version in the sidebar', () => {
  it('says when the package is ahead of its last release', () => {
    expect(describeBuild({ version: '1.2.0', commit: '1a2b3c4', released: true })).toBe('1.2.0 · 1a2b3c4')
    expect(describeBuild({ version: '1.2.0', commit: '1a2b3c4', released: false })).toBe('1.2.0 · Unreleased · 1a2b3c4')
    expect(describeBuild({ version: '1.2.0', released: false })).toBe('1.2.0 · Unreleased')
  })

  it('reads this checkout', () => {
    expect(readBuild().version).toMatch(/^\d+\.\d+\.\d+/)
    expect(readBuild().commit).toMatch(/^[\da-f]{7,}$/)
  })
})

describe('the motion switch', () => {
  it('does the same as the setting of the device', () => {
    // A browser setting cannot be switched from a page, so Storybook repeats the rule of the library.
    const rule = (css: string): string =>
      (/animation-duration: 0s[^}]*/.exec(css)?.[0] ?? 'none')
        .replace(/ !important/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    const library = readFileSync(new URL('../packages/ui/css/styles.css', import.meta.url), 'utf8')
    const storybook = readFileSync(new URL('../apps/docs/.storybook/docs.css', import.meta.url), 'utf8')
    expect(rule(storybook)).toBe(rule(library))
  })
})
