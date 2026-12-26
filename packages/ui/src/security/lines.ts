import { codePointLabel, tokenize } from './characters.ts'

/* Internal to /security: the lines of a hostile text as plain values, without React and without the page. */

/** From here on only the lines in view are in the page. Behaviour defaults, ADR 0052. */
const LONG_LINES = 500
const LONG_CHARACTERS = 30_000
/** Lines printed at most. */
export const PAPER_LINES = 10_000
/** Characters of a line at first, as in `UntrustedText`. */
export const LINE_START = 300
/** Characters that "Show more" adds. Few enough that a line of nothing but hidden characters does not stop the page. */
export const LINE_STEP = 5000

/** A marker is three elements and wider than a letter, so a hidden character counts as much as this many others. */
const HIDDEN_COUNTS = 5

/** Nearly as `tokenize` finds them, but fast. */
const HIDDEN = /[\p{Cc}\p{Cf}\p{Cs}\p{Default_Ignorable_Code_Point}]|(?<=\p{M}{15})\p{M}/gu
const LOW_SURROGATE = /[\uDC00-\uDFFF]/

/**
 * Splits a text at its line ends, `\n` or `\r\n`. Everything else that could look like one stays in
 * the line, so that it becomes a marker and cannot pretend to start a header.
 * @param text - the text as it arrived
 */
export function splitLines(text: string): string[] {
  const lines = text.split(/\r?\n/)
  if (lines.at(-1) === '') lines.pop()
  return lines
}

/**
 * Whether a text is too much to be in the page at once.
 * @param lines - its lines
 */
export function isLong(lines: readonly string[]): boolean {
  if (lines.length >= LONG_LINES) return true
  let sum = 0
  for (const line of lines) {
    const start = line.slice(0, LINE_START)
    sum += start.length + (start.match(HIDDEN)?.length ?? 0) * (HIDDEN_COUNTS - 1)
  }
  return sum > LONG_CHARACTERS
}

let segmenter: Intl.Segmenter | undefined

/**
 * The start of a line. It ends between two characters as a reader counts them, unless one of them has no end.
 * @param line - the whole line
 * @param most - its length at most, in UTF-16 units
 */
export function keepStart(line: string, most: number): string {
  if (line.length <= most) return line
  segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  let end = 0
  // A little more than needed, so that the last character is seen whole.
  for (const { index } of segmenter.segment(line.slice(0, most + 50))) {
    if (index > most) break
    end = index
  }
  // Letters can carry thousands of accents, and then there is no good place.
  if (end < most - 50) end = LOW_SURROGATE.test(line[most] ?? '') ? most - 1 : most
  return line.slice(0, end)
}

/**
 * How many characters a text has. Faster than counting as a reader would, for lines with millions of them.
 * @param text - the text
 */
export function countCharacters(text: string): number {
  let count = 0
  for (let index = 0; index < text.length; index += (text.codePointAt(index) ?? 0) > 0xffff ? 2 : 1) count += 1
  return count
}

/**
 * A text as people see it: each hidden character as its code, such as `[U+202E]`, so that it does no
 * harm where it is pasted. Tabs stay tabs.
 * @param text - the text as it arrived
 * @param from - where the part to write starts. What stands before it decides what is hidden.
 * @param to - where that part ends
 */
export function asSeen(text: string, from = 0, to: number = text.length): string {
  return tokenize(text.slice(0, to))
    .map(({ kind, offset, value }) => {
      if (offset + value.length <= from) return ''
      if (kind === 'hidden') return value === '\t' ? value : `[${codePointLabel(value)}]`
      // From inside a run. It may start in the middle of an emoji, whose joiners then stand alone.
      return offset < from ? asSeen(value.slice(from - offset)) : value
    })
    .join('')
}

/**
 * The places of the lines that contain some words. Capitals make no difference, and signs of a pattern
 * stand for themselves: a pattern from outside could keep the browser busy for ever.
 * @param lines - the lines
 * @param words - what to look for
 */
export function findLines(lines: readonly string[], words: string): number[] {
  const wanted = words.toLowerCase()
  const found: number[] = []
  if (wanted === '') return found
  lines.forEach((line, index) => {
    if (line.toLowerCase().includes(wanted)) found.push(index)
  })
  return found
}
