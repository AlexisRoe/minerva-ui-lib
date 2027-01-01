import { afterEach, describe, expect, it, vi } from 'vitest'
import { addDays, checkDay, firstWeekday, formatDay, isDay, lastDays, lastMonth, longDay, pickPeriod, readDay, todayIn } from './dates.ts'

const ZONES = ['Europe/Berlin', 'America/New_York', 'Pacific/Auckland']

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe('isDay', () => {
  it.each(['2026-10-01', '2024-02-29', '2000-02-29'])('accepts %s', (day) => expect(isDay(day)).toBe(true))
  it.each(['2026-02-29', '1900-02-29', '2026-02-31', '2026-13-01', '2026-00-10', '2026-1-1', '2026-10-01T00:00', '', 'today'])('refuses "%s"', (day) =>
    expect(isDay(day)).toBe(false),
  )
})

describe('readDay', () => {
  it.each([
    ['de', '01.10.2026'],
    ['de', '1.10.2026'],
    ['de', ' 1. 10. 2026 '],
    ['de', '1 10 2026'],
    ['en', '10/01/2026'],
    ['en', '10/1/2026'],
    ['en-GB', '01/10/2026'],
    ['es', '1/10/2026'],
    ['sv', '2026-10-01'],
    ['zh', '2026/10/1'],
    ['zh-TW', '2026/10/01'],
    ['zh-HK', '1/10/2026'],
    // The one order that is the same everywhere.
    ['de', '2026-10-01'],
    ['en', '2026-10-01'],
  ])('reads in %s: %s', (language, text) => expect(readDay(text, language)).toEqual({ day: '2026-10-01' }))

  it.each(['2026/10/1', '2026/10/01', '2026-10-01'])('reads %s in full-width signs too, as an input method for Chinese writes them', (text) => {
    const wide = text.replace(/./g, (sign) => String.fromCharCode(sign.charCodeAt(0) + 0xfee0))
    expect(wide).toMatch(/^２０２６/)
    expect(readDay(wide, 'zh')).toEqual({ day: '2026-10-01' })
  })

  it('reads the same words as another day in another language', () => {
    expect(readDay('01/10/2026', 'en')).toEqual({ day: '2026-01-10' })
    expect(readDay('01/10/2026', 'es')).toEqual({ day: '2026-10-01' })
  })

  it.each([
    // Written as in another country: nobody knows which number is the month.
    ['en', '01.10.2026'],
    ['en', '10-01-2026'],
    ['de', '01/10/2026'],
    ['de', '01.10'],
    ['de', 'morgen'],
    ['de', '01102026'],
    ['de', '2026-1-1'],
    ['en', '13/01/2026'],
    ['de', '00.10.2026'],
    ['de', '1.10.2026 5'],
    ['de', '1.10.202'],
    ['zh', '01/10/2026'],
    ['zh', '十月'],
  ])('does not guess in %s: %s', (language, text) => expect(readDay(text, language)).toEqual({ problem: 'format' }))

  it('does not guess the century', () => {
    expect(readDay('01.10.26', 'de')).toEqual({ problem: 'year' })
    expect(readDay('01.10.0026', 'de')).toEqual({ problem: 'year' })
  })

  it.each([
    ['31.02.2026', { month: '2026-02', days: 28 }],
    ['30.02.2024', { month: '2024-02', days: 29 }],
    ['29.02.2026', { month: '2026-02', days: 28 }],
    ['31.04.2026', { month: '2026-04', days: 30 }],
  ])('says how long the month is: %s', (text, rest) => expect(readDay(text, 'de')).toEqual({ problem: 'impossible', ...rest }))

  it.each([
    ['ar', '٠١/١٠/٢٠٢٦'],
    ['ar-EG', '١/١٠/٢٠٢٦'],
    ['ar', '2026-10-01'],
    ['fa', '۲۰۲۶/۱۰/۰۱'],
    // As `Intl` writes it, with invisible marks for the direction.
    ['ar', '1\u200f/10\u200f/2026'],
  ])('reads the digits of an Arabic or Persian keyboard: %s, %s', (language, text) => expect(readDay(text, language)).toEqual({ day: '2026-10-01' }))

  it('reads the leap day', () => expect(readDay('29.02.2024', 'de')).toEqual({ day: '2024-02-29' }))
})

describe('formatDay', () => {
  it.each([
    ['de', '01.10.2026'],
    ['en', '10/01/2026'],
    ['en-GB', '01/10/2026'],
    ['es', '01/10/2026'],
    ['sv', '2026-10-01'],
    ['zh', '2026/10/01'],
    ['zh-TW', '2026/10/01'],
    ['zh-HK', '01/10/2026'],
    ['zh-SG', '2026/10/01'],
  ])('writes it in %s, and can read it again', (language, text) => {
    expect(formatDay('2026-10-01', language)).toBe(text)
    expect(readDay(text, language)).toEqual({ day: '2026-10-01' })
  })

  it('names the day in words', () => {
    expect(longDay('2026-10-01', 'en')).toBe('Thursday, October 1, 2026')
    expect(longDay('2026-10-01', 'de')).toBe('Donnerstag, 1. Oktober 2026')
  })
})

describe('firstWeekday', () => {
  it.each([
    ['de', 1],
    ['es', 1],
    ['en-GB', 1],
    ['en', 0],
    ['en-US', 0],
    ['ar-EG', 6],
    ['en-XA', 1],
    ['zh', 1],
    ['zh-TW', 0],
  ])('knows the first day of the week in %s', (language, day) => expect(firstWeekday(language)).toBe(day))

  it.each([
    ['de', 1],
    ['en', 0],
    ['pt-BR', 0],
    ['ar-EG', 6],
  ])('also in a browser that cannot say it: %s', (language, day) => {
    const { prototype } = Intl.Locale as unknown as { prototype: { getWeekInfo?: unknown } }
    const original = Object.getOwnPropertyDescriptor(prototype, 'getWeekInfo')
    Object.defineProperty(prototype, 'getWeekInfo', { value: undefined, configurable: true })
    try {
      expect(firstWeekday(language)).toBe(day)
    } finally {
      if (original) Object.defineProperty(prototype, 'getWeekInfo', original)
    }
  })
})

describe('todayIn', () => {
  it('is another day in another zone at the same moment', () => {
    const now = Date.parse('2026-10-01T11:30:00Z')
    expect(ZONES.map((zone) => todayIn(zone, now))).toEqual(['2026-10-01', '2026-10-01', '2026-10-02'])
    expect(ZONES.map((zone) => todayIn(zone, Date.parse('2026-10-01T02:00:00Z')))).toEqual(['2026-10-01', '2026-09-30', '2026-10-01'])
  })

  it.each([
    ['Europe/Berlin', '2026-10-01'],
    ['America/New_York', '2026-09-30'],
    ['Pacific/Auckland', '2026-10-01'],
  ])('is the day of the device without a zone: %s', (zone, day) => {
    vi.stubEnv('TZ', zone)
    vi.useFakeTimers({ now: new Date('2026-10-01T02:00:00Z') })
    expect(new Date().getTimezoneOffset()).not.toBe(0)
    expect(todayIn()).toBe(day)
  })
})

describe.each(ZONES)('days in %s', (zone) => {
  it('do not move, also when the clocks change', () => {
    vi.stubEnv('TZ', zone)
    // Around both changes in Europe, America and New Zealand.
    for (const day of ['2026-03-08', '2026-03-29', '2026-04-05', '2026-09-27', '2026-10-25', '2026-11-01']) {
      expect(addDays(addDays(day, 1), -1)).toBe(day)
      expect(readDay(formatDay(day, 'de'), 'de')).toEqual({ day })
    }
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(longDay('2026-03-29', 'en')).toBe('Sunday, March 29, 2026')
  })
})

describe('checkDay', () => {
  const limits = { min: '2026-10-05', max: '2026-10-20', blocked: ['2026-10-12'] }
  it.each([
    ['2026-10-04', 'early'],
    ['2026-10-05', undefined],
    ['2026-10-12', 'blocked'],
    ['2026-10-20', undefined],
    ['2026-10-21', 'late'],
  ])('%s is %s', (day, problem) => expect(checkDay(day, limits)).toBe(problem))

  it('asks a function', () => {
    const blocked = (day: string): boolean => day.endsWith('-13')
    expect(checkDay('2026-10-13', { blocked })).toBe('blocked')
    expect(checkDay('2026-10-14', { blocked })).toBeUndefined()
  })
  it('has no limits by itself', () => expect(checkDay('1066-10-14', {})).toBeUndefined())
})

describe('the quick choices', () => {
  it('count today', () => expect(lastDays(7, '2026-03-02')).toEqual({ start: '2026-02-24', end: '2026-03-02' }))
  it('know how long the last month was', () => {
    expect(lastMonth('2024-03-31')).toEqual({ start: '2024-02-01', end: '2024-02-29' })
    expect(lastMonth('2026-01-15')).toEqual({ start: '2025-12-01', end: '2025-12-31' })
  })
})

describe('pickPeriod', () => {
  const none = { start: null, end: null }
  it.each([
    [none, 'start', '2026-10-09', { start: '2026-10-09', end: null }, 'end'],
    [{ start: '2026-10-09', end: null }, 'end', '2026-10-12', { start: '2026-10-09', end: '2026-10-12' }, 'done'],
    // One day is a period.
    [{ start: '2026-10-09', end: null }, 'end', '2026-10-09', { start: '2026-10-09', end: '2026-10-09' }, 'done'],
    [{ start: '2026-10-09', end: null }, 'end', '2026-10-05', { start: '2026-10-05', end: null }, 'end'],
    [none, 'end', '2026-10-12', { start: null, end: '2026-10-12' }, 'start'],
    [{ start: null, end: '2026-10-12' }, 'start', '2026-10-09', { start: '2026-10-09', end: '2026-10-12' }, 'done'],
    [{ start: '2026-10-09', end: '2026-10-12' }, 'start', '2026-10-10', { start: '2026-10-10', end: '2026-10-12' }, 'end'],
    [{ start: '2026-10-09', end: '2026-10-12' }, 'start', '2026-10-20', { start: '2026-10-20', end: null }, 'end'],
  ] as const)('%o, the %s, %s', (period, active, day, next, step) => expect(pickPeriod(period, active, day)).toEqual({ period: next, next: step }))
})
