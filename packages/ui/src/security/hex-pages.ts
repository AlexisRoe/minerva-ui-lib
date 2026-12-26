/*
 * Internal to /security: which page of a file HexView shows, asks for and keeps, as plain values
 * without React. An answer comes from the app's backend and may be anything, so it is checked here.
 */

/** Offsets that start a row, at any width of the table. */
const ROW = 16
/** How many pages stay in memory, so that going back is quick. */
export const PAGES_KEPT = 8

/** Where the view is in the file. Each step makes a new one, also to the same page. */
export interface Place {
  /** The offset of the first byte in the page, a multiple of 16. */
  start: number
  /** The byte people are at, or that Tab goes to. */
  at: number
  /** Whether that byte is chosen. */
  chosen: boolean
  /** What happens once its bytes are there: people go to the byte, or it only comes into view. */
  arrive?: 'focus' | 'scroll' | undefined
}

/** Why there are no bytes: the source failed, or its answer is not what was asked for. */
export type Problem = 'failed' | 'refused'

/** Everything the view knows about one file. */
export interface Reading {
  place: Place
  /** The pages that arrived last, the newest at the end. */
  pages: readonly { start: number; bytes: Uint8Array }[]
  /** Where people were when they last saw bytes, for a step that leads beyond the end. */
  before?: Place | undefined
  /** How many bytes the file has, once that is known. */
  size: number | undefined
  /** No offset from here on is in the file. */
  limit: number
  problem?: Problem | undefined
  /** Whether people asked for an offset that is not in the file. */
  missing: boolean
  /** Whether there is more than one page. It stays true, so that the buttons never vanish under the focus. */
  paged: boolean
  /** Whether people or the app have gone anywhere yet. The first page is not announced. */
  moved: boolean
}

/** Also true for an array from another window, and never for a text or a list from an API. */
export const isBytes = (value: unknown): value is Uint8Array => Object.prototype.toString.call(value) === '[object Uint8Array]'

/**
 * An offset as people write it: `512`, or `0x200` in hexadecimal.
 * @param text - what they wrote
 */
export function parseOffset(text: string): number | undefined {
  const digits = text.trim()
  // `Number` reads both, but also "", "1e3" and "0b1".
  const offset = /^(\d+|0x[\da-f]+)$/i.test(digits) ? Number(digits) : Number.NaN
  return Number.isSafeInteger(offset) ? offset : undefined
}

/**
 * Where the page with an offset starts: at its row, or earlier if the file would end before the page is full.
 * @param at - the offset
 * @param size - how many bytes the file has, if that is known
 * @param pageSize - how many bytes a page has
 */
export function startOf(at: number, size: number | undefined, pageSize: number): number {
  const row = at - (at % ROW)
  return size === undefined ? row : Math.min(row, Math.max(0, Math.ceil((size - pageSize) / ROW) * ROW))
}

/**
 * A file that is opened.
 * @param at - the offset the app wants to show. Left out, or not in the file: the start
 * @param size - how many bytes it has, if that is known
 * @param pageSize - how many bytes a page has
 */
export function openAt(at: number | undefined, size: number | undefined, pageSize: number): Reading {
  const limit = size ?? Number.MAX_SAFE_INTEGER
  const wanted = at !== undefined && Number.isSafeInteger(at) && at >= 0 && at < limit ? at : 0
  return {
    place: { start: startOf(wanted, size, pageSize), at: wanted, chosen: false },
    pages: [],
    size,
    limit,
    missing: false,
    paged: size !== undefined && size > pageSize,
    moved: false,
  }
}

/**
 * The bytes of the page in view, if they are there.
 * @param reading - the file
 */
export const bytesOf = ({ pages, place }: Reading): Uint8Array | undefined => pages.find(({ start }) => start === place.start)?.bytes

/**
 * How many bytes the page in view has, as far as that is known.
 * @param reading - the file
 * @param pageSize - how many bytes a full page has
 */
export const lengthOf = ({ place, size }: Reading, pageSize: number): number => (size === undefined ? pageSize : Math.min(pageSize, size - place.start))

/**
 * Goes to an offset.
 * @param reading - the file
 * @param at - the offset
 * @param pageSize - how many bytes a page has
 * @param arrive - `focus` if people asked for it, `scroll` if the app did
 */
export function goTo(reading: Reading, at: number | undefined, pageSize: number, arrive: 'focus' | 'scroll' = 'focus'): Reading {
  const people = arrive === 'focus'
  if (at === undefined || !Number.isSafeInteger(at) || at < 0 || at >= reading.limit) return people ? { ...reading, missing: true } : reading
  const place = { start: startOf(at, reading.size, pageSize), at, chosen: people, arrive }
  return { ...reading, place, problem: undefined, missing: false, moved: true }
}

/**
 * Goes to the page after or before. The same reading if there is none.
 * @param reading - the file
 * @param step - 1 for the page after, -1 for the one before
 * @param pageSize - how many bytes a page has
 * @param at - the byte people are at, if they turn the page from inside the table. They stay at that place in the page
 */
export function turned(reading: Reading, step: 1 | -1, pageSize: number, at?: number): Reading {
  const { place, limit, before } = reading
  const start = Math.max(0, place.start + step * pageSize)
  if (start === place.start || start >= limit) return reading
  const next = at === undefined ? start : Math.min(start + at - place.start, limit - 1)
  return {
    ...reading,
    place: { start, at: next, chosen: at !== undefined },
    before: before?.start === place.start ? { start: place.start, at: at ?? place.at, chosen: at !== undefined } : before,
    problem: undefined,
    missing: false,
    moved: true,
  }
}

/**
 * The page in view could not be had.
 * @param reading - the file
 * @param start - the page that was asked for. A late answer for another one changes nothing
 * @param problem - why
 */
export const failed = (reading: Reading, start: number, problem: Problem): Reading =>
  start === reading.place.start && !bytesOf(reading) ? { ...reading, problem } : reading

/**
 * An answer has arrived.
 * @param reading - the file
 * @param start - the page that was asked for. A late answer for another one changes nothing
 * @param bytes - the answer, which may be anything
 * @param pageSize - how many bytes a page has
 */
export function received(reading: Reading, start: number, bytes: Uint8Array, pageSize: number): Reading {
  const { place, size, before } = reading
  if (start !== place.start) return reading
  const wanted = lengthOf(reading, pageSize)
  // With a known size every byte has to be there. Without one, a page that is not full is the last.
  if (!isBytes(bytes) || bytes.length > wanted || (size !== undefined && bytes.length < wanted)) return failed(reading, start, 'refused')

  const end = start + bytes.length
  const last = bytes.length < pageSize
  const found = { limit: last ? Math.min(end, reading.limit) : reading.limit, paged: reading.paged || (size ?? Number.POSITIVE_INFINITY) > pageSize }
  if (last && size === undefined) {
    // An empty page says only that the file ends here or earlier. It is the end if the page before is full.
    const full = reading.pages.some((page) => page.start + page.bytes.length === end)
    const known = bytes.length > 0 || start === 0 || full ? end : undefined
    const ended = { ...reading, ...found, size: known, paged: reading.paged || start > 0 }
    // People asked for a byte that is not there, or for a page without any.
    if ((bytes.length === 0 && start > 0) || (place.arrive === 'focus' && place.at >= end))
      return { ...ended, place: before ? { ...before, arrive: undefined } : { start: 0, at: 0, chosen: false }, missing: place.arrive === 'focus' }
    return arrived(ended, start, bytes)
  }
  return arrived({ ...reading, ...found }, start, bytes)
}

function arrived(reading: Reading, start: number, bytes: Uint8Array): Reading {
  // The page may have fewer bytes than expected.
  const at = Math.min(reading.place.at, Math.max(start, start + bytes.length - 1))
  const place = at === reading.place.at ? reading.place : { ...reading.place, at }
  // A copy, because an answer may be a small part of a large buffer.
  const pages = [...reading.pages.filter((page) => page.start !== start), { start, bytes: bytes.slice() }].slice(-PAGES_KEPT)
  return { ...reading, place, pages, before: { ...place, arrive: undefined }, problem: undefined }
}
