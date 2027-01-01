/*
 * Internal to /security: bytes and their places as plain values, without React and without the page.
 * Offsets go beyond 4 GB, so they are only added, divided and compared. The bit operators of
 * JavaScript are wrong from 2 GB on.
 */

/** What stands for a byte that is not a printable character. */
export const DOT = '·'

/**
 * A byte as two hexadecimal digits, such as `4D`.
 * @param value - the byte, 0 to 255
 */
export const toHex = (value: number): string => value.toString(16).toUpperCase().padStart(2, '0')

/**
 * The character of a byte, if it is one of the 95 printable ones of ASCII.
 * @param value - the byte
 */
export const characterOf = (value: number): string | undefined => (value >= 0x20 && value <= 0x7e ? String.fromCharCode(value) : undefined)

/**
 * Bytes as numbers, such as `4D 5A 90`. The only form they are copied in.
 * @param bytes - the bytes
 */
export const numbersOf = (bytes: Uint8Array): string => Array.from(bytes, toHex).join(' ')

/**
 * Bytes as text, with a dot for each one that cannot be printed.
 * @param bytes - the bytes
 */
export const textOf = (bytes: Uint8Array): string => Array.from(bytes, (value) => characterOf(value) ?? DOT).join('')

/**
 * How many digits the offsets of a table have, so that all rows have the same number.
 * @param last - its highest offset
 */
export const digitsOf = (last: number): number => Math.max(8, last.toString(16).length)

/**
 * An offset in hexadecimal, such as `00000200`.
 * @param offset - the place in the file
 * @param digits - how many digits it has at least
 */
export const formatOffset = (offset: number, digits = 8): string => offset.toString(16).toUpperCase().padStart(digits, '0')

/** A step in the table. `First` and `Last` are its ends, `Home` and `End` those of a row. */
export type Move = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End' | 'First' | 'Last' | 'PageUp' | 'PageDown'

/** The bytes in the page. */
interface Shown {
  /** The offset of the first one, which starts a row. */
  start: number
  /** The offset after the last one. */
  end: number
  /** How many stand in a row. */
  perRow: number
}

/**
 * Where a step leads. It stays at the byte if there is none in that direction.
 * @param move - the step
 * @param from - the offset people are at
 * @param shown - the bytes in the page
 */
export function stepTo(move: Move, from: number, { start, end, perRow }: Shown): number {
  const column = (from - start) % perRow
  const row = from - column
  const lastRow = end - 1 - ((end - 1 - start) % perRow)
  switch (move) {
    case 'ArrowLeft':
      return Math.max(from - 1, start)
    case 'ArrowRight':
      return Math.min(from + 1, end - 1)
    case 'ArrowUp':
      return from - perRow >= start ? from - perRow : from
    case 'ArrowDown':
      return from + perRow < end ? from + perRow : from
    case 'Home':
      return row
    case 'End':
      return Math.min(row + perRow, end) - 1
    case 'First':
      return start
    case 'Last':
      return end - 1
    case 'PageUp':
      return start + column
    case 'PageDown':
      return lastRow + column < end ? lastRow + column : Math.max(lastRow + column - perRow, from)
  }
}

/** Bytes that `HexView` marks, such as those your backend found something in. */
export interface HexViewRange {
  /** The first byte, counted from the start of the file, which is 0. */
  offset: number
  /** How many bytes. */
  length: number
  /** What they are, in your own words, such as "File signature". Never text from an email or a file. */
  label: string
}

/** A marked range, as far as it is in the page. */
export interface Mark {
  /** Its first byte in the page. */
  from: number
  /** The byte after its last one in the page. */
  to: number
  /** Its first byte in the file. */
  first: number
  /** Its last byte in the file. */
  last: number
  /** What the bytes are. */
  label: string
}

/**
 * Whether the file has at least one byte of a range. A wrong number from an API has none.
 * @param range - the range
 * @param size - how many bytes the file has, if that is known
 */
export const isInFile = ({ offset, length }: HexViewRange, size: number | undefined): boolean =>
  Number.isSafeInteger(offset) && Number.isSafeInteger(length) && offset >= 0 && length >= 1 && offset < (size ?? Number.POSITIVE_INFINITY)

/**
 * The ranges that touch a page, in the order given and each one once. Those that are not in the file are left out.
 * @param ranges - what the app wants to mark
 * @param page - the offset of the first byte, and the one after the last
 * @param size - how many bytes the file has, if that is known
 */
export function marksIn(ranges: readonly HexViewRange[] | undefined, { start, end }: Pick<Shown, 'start' | 'end'>, size: number | undefined): Mark[] {
  const marks: Mark[] = []
  for (const range of ranges ?? []) {
    if (!isInFile(range, size)) continue
    const { offset: first, length, label } = range
    const after = Math.min(first + length, size ?? Number.MAX_SAFE_INTEGER)
    const [from, to, last] = [Math.max(first, start), Math.min(after, end), after - 1]
    if (from < to && !marks.some((mark) => mark.first === first && mark.last === last && mark.label === label)) marks.push({ from, to, first, last, label })
  }
  return marks
}

/**
 * Whether two lists mark the same, so that a list an app writes anew each time it renders changes nothing.
 * @param one - a list
 * @param other - the other
 */
export const sameRanges = (one: readonly HexViewRange[] | undefined, other: readonly HexViewRange[] | undefined): boolean =>
  one === other ||
  (one?.length === other?.length &&
    (one ?? []).every(({ offset, length, label }, index) => {
      const range = other?.[index]
      return Object.is(offset, range?.offset) && Object.is(length, range?.length) && label === range?.label
    }))
