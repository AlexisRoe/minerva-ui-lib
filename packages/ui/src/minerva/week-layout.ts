/*
 * Internal to WeekCalendar: where each meeting stands. Times are local date-times without a zone,
 * and all arithmetic is in UTC, so the clock change of a country cannot move a meeting.
 */

const MINUTE = 60_000
const DAY_MINUTES = 1440
/** A shorter meeting takes the room of half an hour, so its title fits and nothing covers it. */
const SHORTEST = 30

const LOCAL = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/

/**
 * Reads a day, so the calendar can count from it. Undefined if there is no such day.
 * @param day - the day, as `2026-11-02`
 */
export function parseDay(day: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return
  const time = Date.parse(`${day}T00:00:00Z`)
  return Number.isNaN(time) || isoDay(time) !== day ? undefined : time
}

/**
 * Writes a time as its day, `2026-11-02`, the form in which days are compared.
 * @param time - the time in milliseconds, read as UTC
 */
export const isoDay = (time: number): string => new Date(time).toISOString().slice(0, 10)

/**
 * Reads a local time. Undefined if it cannot be read, and that includes a time with a zone.
 * @param value - the local time, as `2026-11-02T10:30`
 */
export function parseLocal(value: string): number | undefined {
  const [, date = '', hour, minute] = LOCAL.exec(value) ?? []
  const day = parseDay(date)
  if (day === undefined || Number(hour) > 24 || Number(minute) > 59) return
  return day + (Number(hour) * 60 + Number(minute)) * MINUTE
}

/** Anything with a start and an end, such as a meeting. */
export interface Timed {
  /** The local start, as `2026-11-02T10:00`. */
  start: string
  /** The local end, as `2026-11-02T11:00`. */
  end: string
}

/** A meeting with its place on one day. */
export interface Placed<Meeting> {
  /** The meeting as the app passed it. */
  meeting: Meeting
  /** The real start, which may be on a day before. */
  start: number
  /** The real end. Undefined if it cannot be read or is not after the start. */
  end: number | undefined
  /** Where its room on this day begins, in minutes from midnight. */
  from: number
  /** Where its room on this day ends. Never less than half an hour after `from`. */
  to: number
  /** Its place beside other meetings at the same time, from 0. */
  lane: number
  /** How many places share the width. */
  lanes: number
}

/**
 * Finds the place of each meeting on one day. A meeting past midnight has a piece on each of its days.
 * @param meetings - all meetings, in any order. Those on other days are left out
 * @param day - the day, as `parseDay` returns it
 */
export function placeDay<Meeting extends Timed>(meetings: readonly Meeting[], day: number): Placed<Meeting>[] {
  const placed: Placed<Meeting>[] = []
  for (const meeting of meetings) {
    const start = parseLocal(meeting.start)
    if (start === undefined) continue
    const read = parseLocal(meeting.end)
    const end = read !== undefined && read > start ? read : undefined
    const first = (start - day) / MINUTE
    const last = end === undefined ? first + 1 : (end - day) / MINUTE
    if (first >= DAY_MINUTES || last <= 0) continue
    const from = Math.min(Math.max(first, 0), DAY_MINUTES - SHORTEST)
    placed.push({ meeting, start, end, from, to: Math.max(Math.min(last, DAY_MINUTES), from + SHORTEST), lane: 0, lanes: 1 })
  }
  // The longer one first, so the short ones stand beside it.
  placed.sort((a, b) => a.from - b.from || b.to - a.to)

  let group: Placed<Meeting>[] = []
  let ends: number[] = []
  const close = (): void => {
    for (const item of group) item.lanes = ends.length
    group = []
    ends = []
  }
  for (const item of placed) {
    if (ends.every((end) => end <= item.from)) close()
    const free = ends.findIndex((end) => end <= item.from)
    item.lane = free === -1 ? ends.length : free
    ends[item.lane] = item.to
    group.push(item)
  }
  close()
  return placed
}

const hour = (value: number, otherwise: number): number => (Number.isFinite(value) ? Math.min(Math.max(Math.trunc(value), 0), 24) : otherwise)

/**
 * The hours to show: the wanted ones, and more if a meeting lies outside them, so none is lost.
 * @param placed - the meetings of all days in view
 * @param startHour - the first hour the app asked for
 * @param endHour - the hour at which the app wants the grid to end
 */
export function visibleHours(placed: readonly Pick<Placed<unknown>, 'from' | 'to'>[], startHour: number, endHour: number): { first: number; last: number } {
  const start = Math.min(hour(startHour, 0), 23)
  const end = Math.max(hour(endHour, 24), start + 1)
  return {
    first: Math.min(start, ...placed.map(({ from }) => Math.floor(from / 60))),
    last: Math.max(end, ...placed.map(({ to }) => Math.ceil(to / 60))),
  }
}

/**
 * Whether a meeting is going on, to mark it as the current one.
 * @param meeting - its real start and end
 * @param now - the time now. Without it, no meeting is the current one
 */
export const isNow = ({ start, end }: Pick<Placed<unknown>, 'start' | 'end'>, now: number | undefined): boolean =>
  now !== undefined && end !== undefined && start <= now && now < end
