/*
 * A day and a time in one time zone, as `2026-10-25T02:30:00+01:00[Europe/Berlin]` (RFC 9557, the
 * format of Temporal). It has the zone, and also its distance to UTC: when the clocks go back, an
 * hour comes twice, and only the distance tells which one is meant.
 */
import { isDay, plainDigits } from './dates.ts'

const MINUTE = 60_000
const DAY = 86_400_000

/** The clock in a zone at a moment, as if it were UTC. */
function clockIn(timeZone: string, moment: number): number {
  const parts = new Intl.DateTimeFormat('en', {
    calendar: 'gregory',
    numberingSystem: 'latn',
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZone,
  }).formatToParts(moment)
  const { year = 0, month = 1, day = 1, hour = 0, minute = 0 } = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]))
  return Date.UTC(year, month - 1, day, hour, minute)
}

/** The day and the time on the clocks of a zone at a moment. */
export function wallClock(timeZone: string, moment: number): { day: string; time: string } {
  const text = new Date(clockIn(timeZone, moment)).toISOString()
  return { day: text.slice(0, 10), time: text.slice(11, 16) }
}

function distance(minutes: number): string {
  const size = Math.abs(minutes)
  const pad = (number: number): string => String(number).padStart(2, '0')
  return `${minutes < 0 ? '-' : '+'}${pad(Math.floor(size / 60))}:${pad(size % 60)}`
}

/**
 * Every moment at which the clocks of a zone show this day and time, the earlier one first. Usually
 * one. None in the hour that is left out when the clocks go forward, two in the one that is repeated.
 * @param day - as `2026-10-25`
 * @param time - as `02:30`
 * @param timeZone - as `Europe/Berlin`
 */
export function zonedTimes(day: string, time: string, timeZone: string): string[] {
  const wanted = Date.parse(`${day}T${time}:00Z`)
  // The distance to UTC a day before and a day after. They differ if the clocks change in between.
  const distances = [wanted - DAY, wanted + DAY].map((moment) => clockIn(timeZone, moment) - moment)
  return [...new Set(distances)]
    .filter((offset) => clockIn(timeZone, wanted - offset) === wanted)
    .sort((a, b) => b - a)
    .map((offset) => `${day}T${time}:00${distance(offset / MINUTE)}[${timeZone}]`)
}

/** The moment a value names, in milliseconds. `undefined` if it names none, such as a time without a zone. */
export function readZoned(value: string): number | undefined {
  const [, moment = '', day = ''] = /^((\d{4}-\d\d-\d\d)T\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d))(?:\[[^\]]+\])?$/.exec(value) ?? []
  const parsed = Date.parse(moment)
  return isDay(day) && !Number.isNaN(parsed) ? parsed : undefined
}

const clock = (language: string): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(language, { numberingSystem: 'latn', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
/** Letters only, so that "p. m." and "PM" are the same. */
const letters = (text: string): string => text.toLowerCase().replace(/[^\p{L}]/gu, '')

/** The time as the language writes it: `14:30`, or `2:30 PM`. */
export function formatTime(time: string, language: string): string {
  const format = clock(language)
  if (!format.resolvedOptions().hour12) return time
  // Intl puts a narrow space before "PM", which nobody can type.
  return format.format(Date.parse(`1970-01-01T${time}:00Z`)).replace(/\s/g, ' ')
}

/** What is wrong with a time that somebody typed. */
export type TimeProblem = 'time' | 'halfDay'

/**
 * Reads a time that somebody typed. Where the language has AM and PM, a time that could be both is a
 * problem. The half of the day may stand before the time, as in "下午2:30", and the signs may be
 * full-width, as an input method for Chinese writes them.
 */
export function readTime(text: string, language: string): { time: string } | { problem: TimeProblem } {
  const [, before = '', hours = '', minutes, after = ''] =
    /^([\p{L}\s.]*?)\s*(\d{1,2})(?:[:.](\d\d))?\s*([\p{L}\s.]*)$/u.exec(plainDigits(text.normalize('NFKC')).trim()) ?? []
  if (before !== '' && after !== '') return { problem: 'time' }
  const mark = before || after
  if (hours === '' || Number(minutes ?? 0) > 59 || (minutes === undefined && mark === '')) return { problem: 'time' }
  const format = clock(language)
  const twelve = format.resolvedOptions().hour12 === true
  const hour = Number(hours)
  if (mark === '') {
    if (hour > 23) return { problem: 'time' }
    if (twelve && hour >= 1 && hour <= 12) return { problem: 'halfDay' }
    return { time: `${hours.padStart(2, '0')}:${minutes}` }
  }
  const marks = [0, DAY / 2].map((moment) => letters(format.formatToParts(moment).find(({ type }) => type === 'dayPeriod')?.value ?? ''))
  const half = ['am', 'pm'].findIndex((name, index) => letters(mark) === name || (twelve && letters(mark) === marks[index]))
  if (half === -1 || hour < 1 || hour > 12) return { problem: 'time' }
  return { time: `${String((hour % 12) + half * 12).padStart(2, '0')}:${minutes ?? '00'}` }
}

/** The part of a zone's name that a format gives, such as `GMT+2`. */
function namePart(timeZone: string, language: string, timeZoneName: 'longGeneric' | 'shortOffset', moment: number): string {
  const parts = new Intl.DateTimeFormat(language, { timeZone, timeZoneName }).formatToParts(moment)
  return parts.find(({ type }) => type === 'timeZoneName')?.value ?? timeZone
}

/** The zone in words and by its place: "Central European Time (Europe/Berlin)". */
export const zoneName = (timeZone: string, language: string): string => `${namePart(timeZone, language, 'longGeneric', Date.now())} (${timeZone})`

/** How far the zone is from UTC at a moment: `GMT+2`. */
export const zoneDistance = (timeZone: string, language: string, moment: number): string => namePart(timeZone, language, 'shortOffset', moment)
