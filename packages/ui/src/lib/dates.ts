/*
 * Calendar days as plain `YYYY-MM-DD` strings. A `Date` is a moment, and the same moment is another
 * day in another time zone. So a `Date` never leaves this file, and all counting is in UTC, where
 * every day has 24 hours.
 */

const DAY = 86_400_000

/** A period of whole days. Both days belong to it. */
export interface DatePeriod {
  /** The first day, as `2026-10-01`. `null` while it is not chosen. */
  start: string | null
  /** The last day, as `2026-10-31`. `null` while it is not chosen. */
  end: string | null
}

/** Which days may be chosen. */
export interface DayLimits {
  /** The earliest day, as `2026-10-01`. */
  min?: string | undefined
  /** The latest day, as `2026-10-31`. */
  max?: string | undefined
  /** Days between them that cannot be chosen: a list, or a function that says `true` for such a day. */
  blocked?: readonly string[] | ((day: string) => boolean) | undefined
}

/** What is wrong with a day that somebody typed. */
export type DayProblem = 'format' | 'year' | 'impossible' | 'early' | 'late' | 'blocked'

/** A day that was read, or why it could not be. */
export type ReadDay = { day: string } | { problem: 'format' | 'year' } | { problem: 'impossible'; month: string; days: number }

const pad = (number: number, digits = 2): string => String(number).padStart(digits, '0')
const isoDay = (time: number): string => new Date(time).toISOString().slice(0, 10)

/** Midnight in UTC on that day. For `Intl`, always together with `timeZone: 'UTC'`. */
export const dayTime = (day: string): number => Date.parse(`${day}T00:00:00Z`)

/** How many days a month has. */
const daysIn = (year: number, month: number): number => new Date(Date.UTC(year, month, 0)).getUTCDate()

/** Whether a text is a day that exists, written as `2026-10-01`. */
export function isDay(text: string): boolean {
  const [, year, month, day] = (/^([1-9]\d{3})-(\d\d)-(\d\d)$/.exec(text) ?? []).map(Number)
  if (year === undefined || month === undefined || day === undefined) return false
  return month >= 1 && month <= 12 && day >= 1 && day <= daysIn(year, month)
}

/** The day so many days later, or earlier. */
export const addDays = (day: string, count: number): string => isoDay(dayTime(day) + count * DAY)

/**
 * The day it is now.
 * @param timeZone - where. Left out, it is the place of the device
 * @param now - the moment
 */
export function todayIn(timeZone?: string, now: number = Date.now()): string {
  const parts = new Intl.DateTimeFormat('en', { calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: 'numeric', day: 'numeric', timeZone })
  const { year, month, day } = Object.fromEntries(parts.formatToParts(now).map(({ type, value }) => [type, Number(value)]))
  return `${pad(year ?? 0, 4)}-${pad(month ?? 0)}-${pad(day ?? 0)}`
}

/**
 * What somebody typed, with the digits 0 to 9. Arabic and Persian keyboards have digits of their own,
 * and a date copied from a page in Arabic has invisible marks for the direction in it.
 */
export const plainDigits = (text: string): string =>
  text.replace(/[\u200e\u200f\u061c]/g, '').replace(/[٠-٩۰-۹]/g, (digit) => String((digit.codePointAt(0) ?? 0) & 0xf))

type Unit = 'day' | 'month' | 'year'

/** How a language writes a date in numbers: the order, and what stands between. */
function writing(language: string): { order: readonly Unit[]; separator: string } {
  const parts = new Intl.DateTimeFormat(language, {
    calendar: 'gregory',
    numberingSystem: 'latn',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(0)
  const order = parts.map(({ type }) => type).filter((type) => type === 'day' || type === 'month' || type === 'year')
  return { order, separator: /[./-]/.exec(parts.find(({ type }) => type === 'literal')?.value ?? '')?.[0] ?? '/' }
}

/**
 * A date in numbers, in the order of the language: `01.10.2026`, or `10/01/2026`.
 * @param parts - what stands for the day, the month and the year
 */
export function inOrder(parts: Readonly<Record<Unit, string>>, language: string): string {
  const { order, separator } = writing(language)
  return order.map((unit) => parts[unit]).join(separator)
}

/** The day in numbers, as people type it. */
export function formatDay(day: string, language: string): string {
  const [year = '', month = '', date = ''] = day.split('-')
  return inOrder({ year, month, day: date }, language)
}

/** The day in words, with the weekday: "Thursday, October 1, 2026". */
export function longDay(day: string, language: string): string {
  return new Intl.DateTimeFormat(language, { calendar: 'gregory', dateStyle: 'full', timeZone: 'UTC' }).format(dayTime(day))
}

/** The day in words, for a sentence: "October 1, 2026". */
export function dayInSentence(day: string, language: string): string {
  return new Intl.DateTimeFormat(language, { calendar: 'gregory', dateStyle: 'long', timeZone: 'UTC' }).format(dayTime(day))
}

/** The month in words: "October 2026". */
export function longMonth(month: string, language: string): string {
  return new Intl.DateTimeFormat(language, { calendar: 'gregory', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dayTime(`${month}-01`))
}

/**
 * Reads what somebody typed. It never guesses: only the order and the sign of the language count,
 * or `2026-10-01`, which means the same everywhere. Dots in a language with slashes could mean the
 * order of another country, so they are a problem and not a date. Full-width digits and signs, as an
 * input method for Chinese writes them, are the same as the others.
 */
export function readDay(text: string, language: string): ReadDay {
  const written = plainDigits(text.normalize('NFKC')).trim()
  if (/^\d{4}-\d\d-\d\d$/.test(written)) return exact(written.split('-').map(Number) as [number, number, number])
  const { order, separator } = writing(language)
  const numbers = written.split(written.includes(separator) ? separator : /\s+/).map((part) => part.trim())
  if (numbers.length !== 3 || !numbers.every((part) => /^\d{1,4}$/.test(part))) return { problem: 'format' }
  const { year = '', month = '', day = '' }: Partial<Record<Unit, string>> = Object.fromEntries(order.map((unit, index) => [unit, numbers[index]]))
  if (month.length > 2 || day.length > 2) return { problem: 'format' }
  if (year.length === 2) return { problem: 'year' }
  if (year.length !== 4) return { problem: 'format' }
  return exact([Number(year), Number(month), Number(day)])
}

function exact([year, month, day]: readonly [number, number, number]): ReadDay {
  if (month < 1 || month > 12 || day < 1) return { problem: 'format' }
  if (year < 1000) return { problem: 'year' }
  const days = daysIn(year, month)
  if (day > days) return { problem: 'impossible', month: `${year}-${pad(month)}`, days }
  return { day: `${year}-${pad(month)}-${pad(day)}` }
}

/** Why a day may not be chosen, if so. */
export function checkDay(day: string, { min, max, blocked }: DayLimits): 'early' | 'late' | 'blocked' | undefined {
  // Days written this way sort like words.
  if (min !== undefined && day < min) return 'early'
  if (max !== undefined && day > max) return 'late'
  return (typeof blocked === 'function' ? blocked(day) : blocked?.includes(day)) ? 'blocked' : undefined
}

/* From CLDR, for browsers without `getWeekInfo`. Everywhere else the week starts on Monday. */
const SUNDAY =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'
const SATURDAY = 'AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'

/** The first day of the week where a language is spoken: 1 is Monday, 0 is Sunday. */
export function firstWeekday(language: string): number {
  const locale = new Intl.Locale(language) as Intl.Locale & { getWeekInfo?: () => { firstDay: number } }
  const known = locale.getWeekInfo?.().firstDay
  if (known !== undefined) return known % 7
  const region = locale.maximize().region ?? ''
  if (region === '') return 1
  return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1
}

/** The last days up to today, which counts. */
export const lastDays = (count: number, today: string): { start: string; end: string } => ({ start: addDays(today, 1 - count), end: today })

/** The whole month before this one. */
export function lastMonth(today: string): { start: string; end: string } {
  const end = addDays(`${today.slice(0, 7)}-01`, -1)
  return { start: `${end.slice(0, 7)}-01`, end }
}

/**
 * The day an app passed, or `null` if there is none. A mistake in the app is reported while it is
 * developed. An empty field is better than a page that breaks.
 * @param component - the component in the message
 */
export function validDay(day: string | null | undefined, component: string): string | null {
  if (day === null || day === undefined || day === '') return null
  if (isDay(day)) return day
  if (process.env.NODE_ENV !== 'production') console.error(`${component}: "${day}" is not a day. Write it as "2026-10-01".`)
  return null
}

/** Which end of a period somebody chooses now. */
export type PeriodEnd = 'start' | 'end'

/**
 * The period after somebody pressed a day in the calendar of a period, and what comes next. An end
 * that would lie before the start is taken away, so people choose it again.
 * @param period - what was chosen before
 * @param active - which end the day is for
 */
export function pickPeriod(period: DatePeriod, active: PeriodEnd, day: string): { period: DatePeriod; next: PeriodEnd | 'done' } {
  const { start, end } = period
  if (active === 'start') {
    const kept = end !== null && end >= day ? end : null
    // With the last day chosen first, this was the only one missing.
    return { period: { start: day, end: kept }, next: start === null && kept !== null ? 'done' : 'end' }
  }
  if (start === null) return { period: { start: null, end: day }, next: 'start' }
  return day < start ? { period: { start: day, end: null }, next: 'end' } : { period: { start, end: day }, next: 'done' }
}
