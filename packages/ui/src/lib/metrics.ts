/*
 * The arithmetic of a scale with landmarks, apart from the drawing so that it can be tested alone.
 * Nobody measures the names: the server and a printer know no widths. So each name gets a box from how
 * much room its letters need at most, and the boxes are kept apart. A name that needs more is cut.
 */
import { finite, round, scaleOf } from './chart.ts'

/** One thing with a place on the scale. */
export interface Spot {
  /** Tells it apart from others with the same name and value. */
  readonly key: string
  /** What it is called where there is room. */
  readonly name: string
  /** What it is called on the scale. */
  readonly short: string
  /** `null` if there is no usable number, and so no place. */
  readonly value: number | null
  /** Whether this is the value itself, and not a landmark. */
  readonly own: boolean
}

/** What the app passes. */
export interface Metrics {
  readonly value: number
  readonly label: string
  readonly landmarks: readonly { readonly name: string; readonly shortName?: string | undefined; readonly value: number }[]
}

/**
 * The landmarks and the value from small to large. The value follows a landmark that is equal to it, and
 * whatever has no number stands at the end.
 */
export function inOrder({ value, label, landmarks }: Metrics): Spot[] {
  const spots: Spot[] = landmarks.map((landmark, index) => ({
    key: `${index}`,
    name: landmark.name,
    short: landmark.shortName ?? landmark.name,
    value: finite(landmark.value),
    own: false,
  }))
  spots.push({ key: 'own', name: label, short: label, value: finite(value), own: true })
  const rank = (spot: Spot): number => spot.value ?? Number.POSITIVE_INFINITY
  return spots.sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
}

/** `linear` for figures of a similar size. `log` if the largest is a thousand times the smallest, or more. */
export type MetricsScale = 'linear' | 'log'

/**
 * Turns a figure into a place from 0 to 100, or `null` if it is no number. A linear scale contains zero. A
 * log scale starts at 1, or lower for smaller figures, and ends at a power of ten.
 * @param spots - everything that has to fit
 * @param scale - the kind of scale
 */
export function placer(spots: readonly Pick<Spot, 'name' | 'value'>[], scale: MetricsScale): (value: unknown) => number | null {
  const known = knownOf(spots)
  const place = scale === 'log' ? logPlace(known) : linearPlace(known)
  return (value) => {
    const figure = finite(value)
    return figure === null ? null : round(Math.min(Math.max(place(figure), 0), 1) * 100)
  }
}

type Known = readonly { readonly name: string; readonly figure: number }[]

function knownOf(spots: readonly Pick<Spot, 'name' | 'value'>[]): Known {
  return spots.flatMap(({ name, value }) => {
    const figure = finite(value)
    return figure === null ? [] : [{ name, figure }]
  })
}

function linearPlace(known: Known): (figure: number) => number {
  return scaleOf(known.map(({ figure }) => figure)).share
}

/** The powers of ten at both ends of a log scale. */
function powersOf(known: Known): { min: number; max: number } {
  const wrong = known.find(({ figure }) => figure <= 0)
  if (wrong) {
    throw new Error(`"${wrong.name}" is ${wrong.figure}, but a log scale has only values above zero. Use scale="linear", or leave it out.`)
  }
  const powers = known.map(({ figure }) => Math.log10(figure))
  const min = powers.reduce((least, power) => Math.min(least, Math.floor(power)), 0)
  const max = powers.reduce((most, power) => Math.max(most, Math.ceil(power)), min + 1)
  return { min, max }
}

function logPlace(known: Known): (figure: number) => number {
  const { min, max } = powersOf(known)
  return (figure) => (Math.log10(figure) - min) / (max - min)
}

/** With more steps than this, their marks would run together on a phone. */
const MOST_STEPS = 24

/**
 * The places of the powers of ten between both ends of a log scale, so that people see what a step is.
 * @param spots - the same as for `placer`
 */
export function stepsOf(spots: readonly Pick<Spot, 'name' | 'value'>[]): number[] {
  const { min, max } = powersOf(knownOf(spots))
  const count = max - min
  return count > MOST_STEPS ? [] : Array.from({ length: count - 1 }, (_, index) => round(((index + 1) / count) * 100))
}

/** A box across the drawing, in percent, and where the words stand in it. */
export interface Box {
  readonly start: number
  readonly width: number
  readonly align: 'start' | 'center' | 'end' | 'stretch'
}

/** The box of a name below the scale. */
export interface NameBox extends Box {
  /** 1 is directly below the scale. */
  readonly line: 1 | 2
  /** Whether a line can lead from its mark to it without crossing another name. */
  readonly led: boolean
}

/** The box of a name: around its mark, or beside it where the drawing ends. */
function boxAt(place: number, wanted: number): Box {
  // So one very long name leaves room for others, and always fits on one side of its mark.
  const width = Math.min(wanted, 50)
  if (place + width / 2 > 100) return { start: round(place - width), width: round(width), align: 'end' }
  if (place - width / 2 < 0) return { start: place, width: round(width), align: 'start' }
  return { start: round(place - width / 2), width: round(width), align: 'center' }
}

/**
 * Finds room for names on two lines. The first and the last one choose first, because they say where the
 * scale begins and ends. A name without room is `undefined`.
 * @param names - in order from left to right: the place of the mark, and the room for the words with their gap, in percent
 */
export function nameBoxes(names: readonly { readonly place: number; readonly width: number }[]): (NameBox | undefined)[] {
  const lines: Record<1 | 2, Box[]> = { 1: [], 2: [] }
  const free = (box: Box, line: 1 | 2): boolean => lines[line].every((other) => box.start >= other.start + other.width || box.start + box.width <= other.start)
  const found = names.map(({ place, width }) => ({ place, box: boxAt(place, width), line: undefined as 1 | 2 | undefined }))
  for (const name of new Set([found.at(0), found.at(-1), ...found])) {
    if (name === undefined) continue
    name.line = free(name.box, 1) ? 1 : free(name.box, 2) ? 2 : undefined
    if (name.line !== undefined) lines[name.line].push(name.box)
  }
  return found.map(({ place, box, line }) =>
    line === undefined ? undefined : { ...box, line, led: line === 1 || lines[1].every(({ start, width }) => place < start || place > start + width) },
  )
}

/**
 * The box of the label above the scale. It has the line to itself, so it takes all the room there is, and
 * always touches the line down to the scale.
 * @param place - the place of the value
 * @param width - the room that the label needs, in percent
 */
export function labelBox(place: number, width: number): Box {
  const half = Math.min(place, 100 - place)
  if (half * 2 >= width) return { start: round(place - half), width: round(half * 2), align: 'center' }
  if (100 - place >= width) return { start: place, width: round(100 - place), align: 'start' }
  if (place >= width) return { start: 0, width: place, align: 'end' }
  return { start: 0, width: 100, align: 'stretch' }
}

/**
 * How wide words are at most, as a multiple of the type size. A little too much only costs room.
 * @param text - one line
 */
export function widthOf(text: string): number {
  let width = 0
  for (const letter of text) {
    if (/[ijlI.,:;'’|!()[\] ]/.test(letter)) width += 0.38
    else if (/[mwMW@%–—]/.test(letter)) width += 0.98
    else if ((letter.codePointAt(0) ?? 0) >= 0x11_00) width += 1.05
    else if (/\p{Lu}/u.test(letter)) width += 0.78
    else width += 0.6
  }
  return width
}
