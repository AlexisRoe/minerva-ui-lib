/*
 * Internal to WeekCalendar: where each meeting stands. Times are local date-times without a zone,
 * and all arithmetic is in UTC, so the clock change of a country cannot move a meeting.
 */

const MINUTE = 60_000
const DAY_MINUTES = 1440
/** A shorter meeting takes the room of half an hour, so its title fits and nothing covers it. */
const SHORTEST = 30

const LOCAL = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/

/** `2026-11-02` as a time, or undefined if there is no such day. */
export function parseDay(day: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return
  const time = Date.parse(`${day}T00:00:00Z`)
  return Number.isNaN(time) || isoDay(time) !== day ? undefined : time
}

export const isoDay = (time: number): string => new Date(time).toISOString().slice(0, 10)

/** `2026-11-02T10:30` as a time, or undefined if it cannot be read. A zone cannot be read either. */
export function parseLocal(value: string): number | undefined {
  const [, date = '', hour, minute] = LOCAL.exec(value) ?? []
  const day = parseDay(date)
  if (day === undefined || Number(hour) > 24 || Number(minute) > 59) return
  return day + (Number(hour) * 60 + Number(minute)) * MINUTE
}

export interface Timed {
  start: string
  end: string
}

export interface Placed<Meeting> {
  meeting: Meeting
  /** The real times. `end` is undefined if it cannot be read or is not after the start. */
  start: number
  end: number | undefined
  /** The room it takes on this day, in minutes from midnight. */
  from: number
  to: number
  /** Meetings at the same time share the width: this one stands in `lane`, of `lanes`. */
  lane: number
  lanes: number
}

/** The meetings of one day, in order. A meeting past midnight has a piece on each of its days. */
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

/** The hours to show: the wanted ones, and more if a meeting lies outside them. */
export function visibleHours(placed: readonly Pick<Placed<unknown>, 'from' | 'to'>[], startHour: number, endHour: number): { first: number; last: number } {
  const start = Math.min(hour(startHour, 0), 23)
  const end = Math.max(hour(endHour, 24), start + 1)
  return {
    first: Math.min(start, ...placed.map(({ from }) => Math.floor(from / 60))),
    last: Math.max(end, ...placed.map(({ to }) => Math.ceil(to / 60))),
  }
}

export const isNow = ({ start, end }: Pick<Placed<unknown>, 'start' | 'end'>, now: number | undefined): boolean =>
  now !== undefined && end !== undefined && start <= now && now < end
