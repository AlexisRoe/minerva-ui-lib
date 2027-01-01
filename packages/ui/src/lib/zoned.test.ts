import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatTime, readTime, readZoned, zonedTimes, zoneName } from './zoned.ts'

afterEach(() => vi.unstubAllEnvs())

describe('zonedTimes', () => {
  it.each([
    ['Europe/Berlin', '2026-10-01', '2026-10-01T14:30:00+02:00[Europe/Berlin]'],
    ['Europe/Berlin', '2026-12-01', '2026-12-01T14:30:00+01:00[Europe/Berlin]'],
    ['America/New_York', '2026-10-01', '2026-10-01T14:30:00-04:00[America/New_York]'],
    ['Pacific/Auckland', '2026-10-01', '2026-10-01T14:30:00+13:00[Pacific/Auckland]'],
    ['Asia/Kolkata', '2026-10-01', '2026-10-01T14:30:00+05:30[Asia/Kolkata]'],
    ['UTC', '2026-10-01', '2026-10-01T14:30:00+00:00[UTC]'],
  ])('names the zone and its distance: %s, %s', (zone, day, value) => expect(zonedTimes(day, '14:30', zone)).toEqual([value]))

  it.each([
    ['Europe/Berlin', '2026-03-29', '02:30'],
    ['America/New_York', '2026-03-08', '02:30'],
    ['Pacific/Auckland', '2026-09-27', '02:30'],
  ])('knows the hour that does not exist: %s', (zone, day, time) => {
    expect(zonedTimes(day, time, zone)).toEqual([])
    expect(zonedTimes(day, '01:59', zone)).toHaveLength(1)
    expect(zonedTimes(day, '03:00', zone)).toHaveLength(1)
  })

  it.each([
    ['Europe/Berlin', '2026-10-25', '02:30', ['+02:00', '+01:00']],
    ['America/New_York', '2026-11-01', '01:30', ['-04:00', '-05:00']],
    ['Pacific/Auckland', '2026-04-05', '02:30', ['+13:00', '+12:00']],
  ])('knows the hour that exists twice, the earlier one first: %s', (zone, day, time, offsets) => {
    const both = zonedTimes(day, time, zone)
    expect(both).toEqual(offsets.map((offset) => `${day}T${time}:00${offset}[${zone}]`))
    const [first, second] = both.map((value) => readZoned(value) ?? 0)
    expect((second ?? 0) - (first ?? 0)).toBe(3_600_000)
  })

  it.each(['Europe/Berlin', 'America/New_York', 'Pacific/Auckland'])('does not depend on the zone of the device: %s', (device) => {
    vi.stubEnv('TZ', device)
    expect(zonedTimes('2026-10-25', '02:30', 'Europe/Berlin')).toHaveLength(2)
    expect(zonedTimes('2026-10-01', '00:00', 'Pacific/Auckland')).toEqual(['2026-10-01T00:00:00+13:00[Pacific/Auckland]'])
  })
})

describe('readZoned', () => {
  it('reads the moment', () => {
    expect(readZoned('2026-10-25T02:30:00+01:00[Europe/Berlin]')).toBe(Date.parse('2026-10-25T01:30:00Z'))
    expect(readZoned('2026-10-25T01:30:00Z')).toBe(Date.parse('2026-10-25T01:30:00Z'))
  })
  it.each(['2026-10-25', '2026-10-25T02:30', '2026-02-31T10:00:00+01:00[Europe/Berlin]', '2026-10-25T25:00:00Z', 'now', ''])(
    'refuses "%s", which names no moment',
    (value) => expect(readZoned(value)).toBeUndefined(),
  )
})

describe('readTime', () => {
  it.each([
    ['de', '14:30', '14:30'],
    ['de', '9:05', '09:05'],
    ['de', '14.30', '14:30'],
    ['de', '0:00', '00:00'],
    ['de', '2:30 PM', '14:30'],
    ['en', '2:30 PM', '14:30'],
    ['en', '2:30pm', '14:30'],
    ['en', '2:30 p.m.', '14:30'],
    ['en', '2 PM', '14:00'],
    ['en', '12:00 AM', '00:00'],
    ['en', '12:15 PM', '12:15'],
    ['zh', '14：30', '14:30'],
    ['zh', '１４：３０', '14:30'],
    ['zh-TW', '下午2:30', '14:30'],
    ['zh-TW', '上午 9：05', '09:05'],
    ['zh-HK', '2:30 下午', '14:30'],
    ['zh-TW', '2:30 PM', '14:30'],
    ['ar', '2:30 م', '14:30'],
    ['ar', '٢:٣٠ م', '14:30'],
    ['ar', '١٢:٠٠ ص', '00:00'],
    // More than twelve can mean one thing only.
    ['en', '14:30', '14:30'],
    ['en', '00:30', '00:30'],
  ])('reads in %s: %s', (language, text, time) => expect(readTime(text, language)).toEqual({ time }))

  it.each(['2:30', '12:00', '02:30'])('asks for AM or PM in English: %s', (text) => expect(readTime(text, 'en')).toEqual({ problem: 'halfDay' }))

  it.each(['下午2:30 PM', '下午14:30', '晚上', '两点半'])('refuses "%s" in Chinese', (text) => expect(readTime(text, 'zh-TW')).toEqual({ problem: 'time' }))

  it.each(['24:00', '12:60', '14', 'noon', '13:00 PM', '0:30 AM', '1430', ''])('refuses "%s"', (text) =>
    expect(readTime(text, 'en')).toEqual({ problem: 'time' }),
  )
})

describe('on the screen', () => {
  it('writes the time as the language does, and can read it again', () => {
    expect([formatTime('14:30', 'de'), formatTime('14:30', 'en'), formatTime('09:05', 'de')]).toEqual(['14:30', '2:30 PM', '09:05'])
    for (const language of ['de', 'en', 'es', 'en-GB', 'es-US', 'ar', 'ar-EG', 'ar-MA', 'zh', 'zh-TW', 'zh-HK', 'zh-SG'])
      for (const time of ['00:00', '09:05', '12:00', '23:59']) expect(readTime(formatTime(time, language), language)).toEqual({ time })
  })

  it('names the zone in words and by its place', () => {
    expect(zoneName('Europe/Berlin', 'en')).toBe('Central European Time (Europe/Berlin)')
    expect(zoneName('Europe/Berlin', 'de')).toBe('Mitteleuropäische Zeit (Europe/Berlin)')
    expect(zoneName('UTC', 'en')).toContain('(UTC)')
  })
})
