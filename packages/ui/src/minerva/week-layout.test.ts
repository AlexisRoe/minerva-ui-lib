import { describe, expect, it } from 'vitest'
import { isNow, isoDay, parseDay, parseLocal, placeDay, visibleHours } from './week-layout.ts'

const monday = Date.UTC(2026, 10, 2)
const on = (start: string, end: string, day = '2026-11-02') => ({ start: `${day}T${start}`, end: `${day}T${end}` })
const lanes = (meetings: Parameters<typeof placeDay>[0]) => placeDay(meetings, monday).map(({ from, lane, lanes: of }) => [from / 60, lane, of])

describe('reading days and times', () => {
  it('reads a day and gives it back', () => {
    expect(parseDay('2026-11-02')).toBe(monday)
    expect(isoDay(monday)).toBe('2026-11-02')
  })

  it.each(['', '2026-02-30', '2026-13-01', '2.11.2026', '2026-11-02T10:00'])('does not read the day "%s"', (day) => {
    expect(parseDay(day)).toBeUndefined()
  })

  it('reads a local time, with or without seconds, and midnight as 24:00', () => {
    expect(parseLocal('2026-11-02T10:30')).toBe(monday + 10.5 * 3_600_000)
    expect(parseLocal('2026-11-02T10:30:00.000')).toBe(monday + 10.5 * 3_600_000)
    expect(parseLocal('2026-11-02T24:00')).toBe(parseLocal('2026-11-03T00:00'))
  })

  it.each(['', '10:30', '2026-11-02', '2026-11-02T10:30Z', '2026-11-02T10:30+01:00', '2026-11-02T10:61', '2026-11-02T25:00', '2026-02-30T10:00'])(
    'does not read the time "%s"',
    (time) => {
      expect(parseLocal(time)).toBeUndefined()
    },
  )
})

describe('placeDay', () => {
  it('gives a meeting without a neighbour the whole width', () => {
    expect(lanes([on('10:00', '11:00'), on('11:00', '12:00')])).toEqual([
      [10, 0, 1],
      [11, 0, 1],
    ])
  })

  it('puts meetings at the same time side by side, and uses a lane again', () => {
    expect(lanes([on('10:30', '11:30'), on('10:00', '11:00'), on('11:00', '12:00'), on('13:00', '14:00')])).toEqual([
      [10, 0, 2],
      [10.5, 1, 2],
      [11, 0, 2],
      [13, 0, 1],
    ])
  })

  it('keeps short meetings from covering each other', () => {
    expect(lanes([on('10:00', '10:05'), on('10:10', '10:15')]).map(([, lane, of]) => [lane, of])).toEqual([
      [0, 2],
      [1, 2],
    ])
  })

  it('splits a meeting at midnight, and leaves out the other days', () => {
    const night = { start: '2026-11-01T23:00', end: '2026-11-02T01:00' }
    expect(placeDay([night], monday)).toMatchObject([{ from: 0, to: 60 }])
    expect(placeDay([night], monday - 86_400_000)).toMatchObject([{ from: 23 * 60, to: 24 * 60 }])
    expect(placeDay([night], monday + 86_400_000)).toEqual([])
    // It ended when this day began.
    expect(placeDay([{ start: '2026-11-01T23:00', end: '2026-11-02T00:00' }], monday)).toEqual([])
  })

  it('stays inside the day at its end', () => {
    expect(placeDay([on('23:55', '23:59')], monday)).toMatchObject([{ from: 23.5 * 60, to: 24 * 60 }])
  })

  it.each([on('10:00', '09:00'), on('10:00', '10:00'), { start: '2026-11-02T10:00', end: 'soon' }])('shows only the start if the end is wrong', (meeting) => {
    expect(placeDay([meeting], monday)).toMatchObject([{ from: 600, to: 630, end: undefined }])
  })

  it('leaves out a meeting whose start cannot be read', () => {
    expect(placeDay([{ start: 'soon', end: '2026-11-02T10:00' }], monday)).toEqual([])
  })
})

describe('visibleHours', () => {
  it('shows the wanted hours', () => {
    expect(visibleHours(placeDay([on('10:00', '11:00')], monday), 8, 18)).toEqual({ first: 8, last: 18 })
  })

  it('shows more for a meeting outside them', () => {
    expect(visibleHours(placeDay([on('06:30', '07:00'), on('19:00', '20:15')], monday), 8, 18)).toEqual({ first: 6, last: 21 })
  })

  it.each([
    [18, 8, { first: 18, last: 19 }],
    [-3, 40, { first: 0, last: 24 }],
    [24, 24, { first: 23, last: 24 }],
    [Number.NaN, Number.NaN, { first: 0, last: 24 }],
  ])('makes something of %s to %s', (start, end, hours) => {
    expect(visibleHours([], start, end)).toEqual(hours)
  })
})

describe('isNow', () => {
  it('counts the start and not the end', () => {
    const meeting = { start: 10, end: 20 }
    expect([9, 10, 19, 20].map((now) => isNow(meeting, now))).toEqual([false, true, true, false])
    expect(isNow(meeting, undefined)).toBe(false)
    expect(isNow({ start: 10, end: undefined }, 10)).toBe(false)
  })
})
