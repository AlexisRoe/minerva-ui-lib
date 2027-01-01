import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { dayInSentence, firstWeekday, formatDay, longDay, readDay } from './dates.ts'
import { columnWeekday, commaOf, listOf, localeOf, shortWeekday } from './locale.ts'

const SOURCE = fileURLToPath(new URL('..', import.meta.url))

describe('localeOf', () => {
  it.each([
    ['pt', 'pt-PT'],
    ['PT', 'pt-PT'],
    ['pt-PT', 'pt-PT'],
    // An app that names the country means it.
    ['pt-BR', 'pt-BR'],
    ['en', 'en'],
    ['fr-CA', 'fr-CA'],
    ['en-XA', 'en-XA'],
    // For Intl, zh alone is Simplified, as in mainland China.
    ['zh', 'zh'],
    ['zh-TW', 'zh-TW'],
  ])('%s is %s', (language, locale) => expect(localeOf(language)).toBe(locale))

  it.each([
    ['fr', 1, '01/10/2026', 'jeudi 1 octobre 2026', '1 octobre 2026'],
    ['nl', 1, '01-10-2026', 'donderdag 1 oktober 2026', '1 oktober 2026'],
    // CLDR says Sunday for Portugal as well as for Brazil.
    ['pt', 0, '01/10/2026', 'quinta-feira, 1 de outubro de 2026', '1 de outubro de 2026'],
  ])('writes the day, and starts the week, as people do in %s', (language, first, numbers, long, sentence) => {
    const locale = localeOf(language)
    expect(firstWeekday(locale)).toBe(first)
    expect(formatDay('2026-10-01', locale)).toBe(numbers)
    expect(readDay(numbers, locale)).toEqual({ day: '2026-10-01' })
    expect(longDay('2026-10-01', locale)).toBe(long)
    expect(dayInSentence('2026-10-01', locale)).toBe(sentence)
  })

  it('writes the day, and starts the week, as people do in Simplified Chinese', () => {
    const locale = localeOf('zh')
    expect(firstWeekday(locale)).toBe(1)
    expect(formatDay('2026-10-01', locale)).toBe('2026/10/01')
    expect(longDay('2026-10-01', locale)).toMatch(/^2026年10月1日星期四$/)
    expect(dayInSentence('2026-10-01', locale)).toMatch(/^2026年10月1日$/)
  })

  it.each([
    ['pt', 'qui.'],
    ['pt-PT', 'qui.'],
    ['pt-BR', 'qui.'],
    ['fr', 'jeu.'],
    ['nl', 'do'],
    ['zh', '周四'],
  ])('shortens the day of the week in %s to %s', (language, name) => expect(shortWeekday(Date.UTC(2026, 9, 1), localeOf(language))).toBe(name))

  it.each([
    ['en', 'Thu'],
    ['pt', 'qui.'],
    ['nl', 'do'],
    // Arabic and Persian have only the full name, which is too wide for a column.
    ['ar', 'خ'],
    ['ar-EG', 'خ'],
    ['fa', 'پ'],
    ['zh', '周四'],
  ])('heads the column of a calendar in %s with %s', (language, name) => expect(columnWeekday(Date.UTC(2026, 9, 1), localeOf(language))).toBe(name))

  it('writes the comma of the language', () => {
    for (const language of ['ar', 'ar-EG', 'fa', 'ur']) expect(commaOf(language)).toBe('، ')
    for (const language of ['zh', 'zh-Hans', 'zh-TW']) expect(commaOf(language)).toBe('，')
    for (const language of ['en', 'de', 'pt-PT', 'arn']) expect(commaOf(language)).toBe(', ')
  })

  it('is needed: for the browser, pt alone is Brazilian', () => {
    const write = (language: string): string => new Intl.NumberFormat(language).format(1_234_567.5).replace(/\s/g, ' ')
    expect(write('pt')).toBe('1.234.567,5')
    expect(write(localeOf('pt'))).toBe('1 234 567,5')
  })

  it('puts something between the values of a sentence in every language', () => {
    const values = ['A 1', 'B 2', 'C 3']
    expect(listOf(values, 'en')).toBe('A 1, B 2, C 3')
    expect(listOf(values, 'de')).toBe(new Intl.ListFormat('de', { type: 'unit' }).format(values))
    for (const language of ['zh', 'zh-Hans', 'zh-TW']) expect(listOf(values, localeOf(language))).toBe('A 1、B 2、C 3')
    expect(listOf(['A 1'], 'zh')).toBe('A 1')
  })

  it('is the only place that shortens the day of the week', () => {
    const files = globSync('**/*.{ts,tsx}', { cwd: SOURCE }).filter((file) => !file.includes('.test.') && file !== 'lib/locale.ts')
    expect(files.filter((file) => /weekday: '(?:short|narrow)'/.test(readFileSync(join(SOURCE, file), 'utf8')))).toEqual([])
  })

  it('is asked wherever a component gives the language of the app to something else', () => {
    // These two are about the code itself, which the app chose.
    const allowed = ['hooks/use-language.ts', 'i18n/index.ts']
    const files = globSync('**/*.{ts,tsx}', { cwd: SOURCE }).filter((file) => !file.includes('.test.') && !allowed.includes(file))
    expect(files).toContain('components/calendar.tsx')
    const found = files.filter((file) =>
      /(?<!localeOf\()i18n\.(?:language|resolvedLanguage)|\{[^{}]*\blanguage\b[^{}]*\} = i18n/.test(readFileSync(join(SOURCE, file), 'utf8')),
    )
    expect(found).toEqual([])
  })
})
