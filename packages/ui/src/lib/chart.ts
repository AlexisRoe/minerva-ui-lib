/*
 * The arithmetic of the charts, apart from the drawing so that it can be tested alone. Figures come
 * from a server, so none of it trusts them: whatever is not a finite number is a gap.
 */
import { codePointLabel, shorten, tokenize } from '../security/characters.ts'

/** How many datasets one drawing can tell apart: there are six colours, each with its own mark. */
export const MAX_DATASETS = 6

/** The size of a drawing in pixels: room for names above, the plot itself, and the labels below. */
export const PLOT = { above: 32, height: 200, below: 24 } as const

/** A state of the design whose colour a dataset may take. */
export type LookState = 'info' | 'suspicious' | 'success' | 'error' | 'warning'

/** One colour with its mark. `earlier` is the grey of a period to compare with, and has no mark. */
export type Look = 'first' | LookState | 'earlier'

/* In an order that keeps the first four apart for people with a red-green deficiency (ADR 0047). */
const LOOKS: readonly Look[] = ['first', 'info', 'warning', 'error', 'success', 'suspicious']

/** What decides about the look of a dataset. */
export interface Styled {
  /** Another period to compare with. */
  readonly earlier?: boolean | undefined
  /** The state that the dataset counts. */
  readonly state?: LookState | undefined
}

/**
 * Gives each dataset its look, in a fixed order. States take their own colour first, and the others take
 * what is left, so that no colour appears twice.
 * @param datasets - at most six
 */
export function looksOf(datasets: readonly Styled[]): Look[] {
  const taken = new Set<Look>()
  const claimed = datasets.map(({ earlier, state }): Look | undefined => {
    if (earlier) return 'earlier'
    if (state === undefined || taken.has(state) || !LOOKS.includes(state)) return undefined
    taken.add(state)
    return state
  })
  return claimed.map((look) => {
    if (look !== undefined) return look
    const free = LOOKS.find((candidate) => !taken.has(candidate)) ?? 'first'
    taken.add(free)
    return free
  })
}

/**
 * A figure that can be drawn, or `null` for a gap.
 * @param value - what the app passed, whatever its type says
 */
export const finite = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)

/** Turns a figure into a place between the bottom and the top of a drawing. */
export interface Scale {
  /** The lowest figure of the drawing: 0, or less. */
  readonly min: number
  /** The highest one: 0, or more. */
  readonly max: number
  /** How far above the bottom a figure stands, from 0 to 1. */
  share: (value: number) => number
}

const STEPS = [1, 2, 4, 6, 8, 10]
/* From 10 on, the half of these is a whole number too. */
const FINE_STEPS = [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10]

/** The next round figure whose half is round too. */
function roundUp(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value))
  // The tolerance absorbs figures such as 0.6000000000000001.
  const round = ((value > 10 ? FINE_STEPS : STEPS).find((step) => step * power >= value * (1 - 1e-9)) ?? 10) * power
  return Number.isFinite(round) && round > 0 ? round : value
}

/**
 * One scale for all figures. It always contains zero, because a bar or a line that starts higher makes
 * small differences look large.
 * @param values - every figure that has to fit. Gaps are left out
 */
export function scaleOf(values: readonly (number | null)[]): Scale {
  const found = values.filter((value) => value !== null)
  const highest = found.reduce((most, value) => Math.max(most, value), 0)
  const lowest = found.reduce((least, value) => Math.min(least, value), 0)
  const max = highest > 0 ? roundUp(highest) : 0
  const min = lowest < 0 ? -roundUp(-lowest) : 0
  // Divided first, because the difference of two very large figures can be more than a number can hold.
  const size = max / 2 - min / 2
  const share = (value: number): number => (size === 0 ? 0 : Math.min(Math.max((value / 2 - min / 2) / size, 0), 1))
  return { min, max, share }
}

/**
 * The figures that get a line and a label. Zero always has its line, so it is not among them.
 * @param scale - the scale of the drawing
 * @param whole - whether all figures are whole, such as a number of emails. Then half an email gets no line
 */
export function ticksOf({ min, max, share }: Scale, whole: boolean): number[] {
  const wanted = min < 0 ? [max, min] : [max, max / 2]
  const zero = share(0)
  // A label needs 20 pixels, and the lines of a drawing must not run together.
  return wanted.filter((value) => value !== 0 && (!whole || Number.isInteger(value)) && Math.abs(share(value) - zero) * PLOT.height >= 20)
}

/** A place across the drawing, in percent. Points stand in the middle of columns of the same width. */
export const across = (at: number, count: number): number => round(((at + 0.5) / count) * 100)

/**
 * Two decimals are finer than a pixel, and keep the page small.
 * @param value - a place or a length
 */
export const round = (value: number): number => Math.round(value * 100) / 100

/** One label below the drawing. */
export interface AxisLabel {
  /** The point it belongs to. */
  readonly at: number
  /** Where its box starts, in percent. */
  readonly start: number
  /** How wide its box is, in percent. */
  readonly width: number
  /** Where the words stand in it. At the edges of the drawing they keep to the edge. */
  readonly align: 'start' | 'center' | 'end'
}

/**
 * Chooses which points get a label, so that labels never cover each other. The last point always has one.
 * @param count - how many points there are
 * @param most - how many labels have room
 */
export function axisLabels(count: number, most: number): AxisLabel[] {
  const every = Math.max(1, Math.ceil(count / most))
  return Array.from({ length: count }, (_, at) => at)
    .filter((at) => (count - 1 - at) % every === 0)
    .map((at) => {
      const middle = ((at + 0.5) / count) * 100
      const half = (every / count) * 50
      const start = Math.max(0, middle - half)
      const end = Math.min(100, middle + half)
      const align = every === 1 || (middle - half >= 0 && middle + half <= 100) ? 'center' : middle + half > 100 ? 'end' : 'start'
      return { at, start: round(start), width: round(end - start), align }
    })
}

/** How much room one name needs, in pixels. */
export const NAME_HEIGHT = 22

/**
 * Moves names apart that would cover each other, and keeps their order.
 * @param places - where each name wants to stand, in pixels from the top
 * @param lowest - the last place there is
 */
export function spread(places: readonly number[], lowest: number): number[] {
  const order = places.map((_, index) => index).sort((a, b) => (places[a] ?? 0) - (places[b] ?? 0))
  const found = [...places]
  let next = Number.NEGATIVE_INFINITY
  for (const index of order) {
    found[index] = Math.max(places[index] ?? 0, next)
    next = (found[index] ?? 0) + NAME_HEIGHT
  }
  let limit = lowest
  for (const index of order.toReversed()) {
    found[index] = Math.min(found[index] ?? 0, limit)
    limit = (found[index] ?? 0) - NAME_HEIGHT
  }
  return found
}

/**
 * Where the names of one or two lines stand: the upper one above its line, the lower one below. Names
 * never cover each other. They leave the lines free where there is room.
 * @param tails - for each line the places of its last points, in pixels from the top of the plot
 */
export function namePlaces(tails: readonly (readonly number[])[]): number[] {
  const boxes = tails.map((tail) => (tail.length === 0 ? { top: PLOT.height, bottom: PLOT.height, end: PLOT.height } : boxOf(tail)))
  const above = (top: number): number => top - 30
  const below = (bottom: number): number => bottom + 8
  const fits = (place: number): boolean => place + NAME_HEIGHT <= PLOT.height
  const [one, two] = boxes
  if (one === undefined) return []
  if (two === undefined) {
    const first = tails[0]?.[0] ?? one.end
    // A line that falls leaves room below it.
    return [one.end > first && fits(below(one.bottom)) ? below(one.bottom) : above(one.top)]
  }
  const upper = one.end <= two.end ? one : two
  const lower = upper === one ? two : one
  let low = below(lower.bottom)
  if (!fits(low)) low = Math.min(above(lower.top), PLOT.height - NAME_HEIGHT)
  let high = above(upper.top)
  // Above both, one over the other. If the top has no room for two, the lower name moves down.
  if (high + NAME_HEIGHT > low) high = low - NAME_HEIGHT
  if (high < -PLOT.above) {
    high = -PLOT.above
    low = Math.max(low, high + NAME_HEIGHT)
  }
  return upper === one ? [high, low] : [low, high]
}

function boxOf(tail: readonly number[]): { top: number; bottom: number; end: number } {
  return { top: Math.min(...tail), bottom: Math.max(...tail), end: tail.at(-1) ?? PLOT.height }
}

/** A point of time that is written as a date. */
interface DateParts {
  readonly date: Date
  /** `2026-12` has no day. */
  readonly day: boolean
}

function dateOf(point: string): DateParts | undefined {
  const found = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(point)
  if (!found) return undefined
  const iso = `${point}${found[3] === undefined ? '-01' : ''}`
  const date = new Date(`${iso}T00:00:00Z`)
  // 30 February would become a day in March.
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso ? undefined : { date, day: found[3] !== undefined }
}

/** The two names of a point. */
export interface PointName {
  /** For the sentence and the table. */
  readonly long: string
  /** Below the drawing. */
  readonly short: string
}

/**
 * Names a point. A month such as `2026-12` and a day such as `2026-12-25` are written in the language of
 * the page, and everything else stays as it is.
 * @param point - what the app passed
 * @param language - the language of the page
 */
export function pointName(point: string, language: string): PointName {
  const found = dateOf(point)
  if (!found) return { long: point, short: point }
  // Plain calendar days, so all of it is in UTC.
  const write = (options: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(found.date)
  return found.day
    ? { long: write({ day: 'numeric', month: 'long', year: 'numeric' }), short: write({ day: 'numeric', month: 'short' }) }
    : { long: write({ month: 'long', year: 'numeric' }), short: write({ month: 'short' }) }
}

const RIGHT_TO_LEFT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u

/**
 * Makes a name safe inside a sentence, where `UntrustedText` cannot stand: hidden characters become
 * their code, a very long name is cut, and Arabic or Hebrew letters cannot reorder the words around.
 * @param name - the name, which may come from outside
 * @param most - how many characters to keep
 */
export function plainName(name: unknown, most = 80): string {
  const { text, truncated } = shorten(typeof name === 'string' ? name : String(name ?? ''), most)
  const visible = tokenize(text)
    .map((token) => (token.kind === 'text' ? token.value : `[${codePointLabel(token.value)}]`))
    .join('')
  const whole = truncated ? `${visible}…` : visible
  return RIGHT_TO_LEFT.test(whole) ? `\u2068${whole}\u2069` : whole
}
