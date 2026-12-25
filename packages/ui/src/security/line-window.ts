import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { rectOfCharacter } from './line-copy.ts'

/*
 * Internal to /security. Keeps only the lines in view in the page (ADR 0052). Lines wrap, so each has
 * its own height: it is guessed until the line was in the page once, then known. The room of the
 * missing lines is a margin above the next one. All styles are set through the DOM, because the CSP
 * blocks a `style` attribute in markup from a server.
 */

/** Lines in the first picture, before anything was measured. More than the box ever shows by itself. */
const FIRST_LINES = 40
/** Lines printed at most. */
export const PAPER_LINES = 10_000

/** From one line up to, but not including, another. */
interface Range {
  /** The first line. */
  first: number
  /** The line after the last one. */
  end: number
}

/** The heights of all lines, and where each one starts. */
interface Heights {
  /** The width they belong to. */
  width: number
  /** For each line, in pixels. */
  each: Float64Array
  /** Where each line starts, and at the end the height of all. */
  starts: Float64Array
}

function addUp({ each, starts }: Heights): void {
  let sum = 0
  for (let index = 0; index < each.length; index++) {
    starts[index] = sum
    sum += each[index] ?? 0
  }
  starts[each.length] = sum
}

/** The line at a distance from the top. */
function lineAt(starts: Float64Array, distance: number): number {
  let low = 0
  let high = Math.max(starts.length - 2, 0)
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if ((starts[middle] ?? 0) <= distance) low = middle
    else high = middle - 1
  }
  return low
}

const pixels = (length: string): number => Number.parseFloat(length) || 0

/** Guesses every height from the number of characters. The font has one width for all of them. */
function guess(list: HTMLElement, width: number, lengths: readonly number[], wrap: boolean): Heights {
  const cell = list.querySelector<HTMLElement>('[data-slot="code-editor-view-text"]')
  const style = cell && getComputedStyle(cell)
  const line = pixels(style?.lineHeight ?? '')
  const padding = pixels(style?.paddingTop ?? '') + pixels(style?.paddingBottom ?? '')
  const room = (cell?.clientWidth ?? 0) - pixels(style?.paddingLeft ?? '') - pixels(style?.paddingRight ?? '')
  // Letters of such fonts are about 0.6 of their size wide.
  const letters = Math.max(Math.floor(room / (pixels(style?.fontSize ?? '') * 0.6)), 1)
  const heights: Heights = {
    width,
    each: Float64Array.from(lengths, (length) => padding + line * (wrap ? Math.max(Math.ceil(length / letters), 1) : 1)),
    starts: new Float64Array(lengths.length + 1),
  }
  addUp(heights)
  return heights
}

/** What `useLineWindow` needs to know. */
export interface LineWindowOptions {
  /** The box that scrolls. */
  box: RefObject<HTMLDivElement | null>
  /** The list in it. */
  list: RefObject<HTMLOListElement | null>
  /** How many characters of each line are shown. */
  lengths: readonly number[]
  /** Whether only the lines in view are in the page. */
  long: boolean
  /** Whether lines wrap. */
  wrap: boolean
  /** Lines that stay in the page wherever people scroll, such as the ends of a selection. In rising order. */
  pinned: readonly number[]
}

/** A line to bring into view. */
export interface LineTarget {
  /** Which line. */
  index: number
  /** How far into it, in UTF-16 units. Counts for a line that is higher than the box. */
  offset?: number
  /** Whether to scroll the page around the box too. */
  page?: boolean
}

/** What `useLineWindow` gives back. */
export interface LineWindow {
  /** The places of the lines to render, in rising order. */
  rows: readonly number[]
  /** Brings a line into view. */
  goTo: (target: LineTarget) => void
}

/**
 * Decides which lines are in the page, and keeps what people read in its place.
 * @param options - the lines and how they are shown
 */
export function useLineWindow({ box, list, lengths, long, wrap, pinned }: LineWindowOptions): LineWindow {
  const count = lengths.length
  const heights = useRef<Heights>(undefined)
  const target = useRef<LineTarget>(undefined)
  const [range, setRange] = useState<Range>({ first: 0, end: FIRST_LINES })
  const [printing, setPrinting] = useState(false)
  const before = useRef<number>(undefined)

  /** Brings the target into view, once it is in the page. */
  const arrive = useCallback((): void => {
    const wanted = target.current
    const frame = box.current
    const line = wanted && list.current?.querySelector<HTMLElement>(`[data-index="${wanted.index}"]`)
    if (!wanted || !frame || !line) return
    const inner = frame.getBoundingClientRect()
    let outer = line.getBoundingClientRect()
    if (outer.height > inner.height && wanted.offset !== undefined) outer = rectOfCharacter(line, wanted.offset) ?? outer
    if (outer.top < inner.top || outer.bottom > inner.bottom) {
      frame.scrollTop += outer.top - inner.top - Math.max((inner.height - outer.height) / 2, 0)
    }
    if (wanted.page) line.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    target.current = undefined
  }, [box, list])

  /** Measures what is in the page, moves nothing that people see, and asks for the lines that are missing. */
  const update = useCallback((): void => {
    const frame = box.current
    const items = list.current
    if (!frame || !items) return
    if (!long) {
      arrive()
      return
    }
    const lines = [...items.children] as HTMLElement[]
    if (printing) {
      for (const line of lines) line.style.marginTop = ''
      items.style.paddingBottom = ''
      return
    }
    /** Gives the missing lines their room. */
    const place = ({ starts }: Heights): void => {
      let next = 0
      for (const line of lines) {
        const index = Number(line.dataset.index)
        const room = (starts[index] ?? 0) - (starts[next] ?? 0)
        line.style.marginTop = room > 0 ? `${room}px` : ''
        next = index + 1
      }
      items.style.paddingBottom = `${(starts[count] ?? 0) - (starts[next] ?? 0)}px`
    }
    // First of all, so that the box is never lower than before and the browser does not move it.
    if (heights.current) place(heights.current)
    if (before.current !== undefined) {
      frame.scrollTop = before.current
      before.current = undefined
    }
    // Closed, such as in another tab. The observer reports when it opens.
    if (frame.clientHeight === 0 || frame.clientWidth === 0) return

    const top = frame.scrollTop
    const known = heights.current
    const reading = known ? lineAt(known.starts, top) : 0
    const into = known ? top - (known.starts[reading] ?? 0) : 0
    const current = known?.width === frame.clientWidth ? known : guess(items, frame.clientWidth, lengths, wrap)
    heights.current = current
    let changed = current !== known
    for (const line of lines) {
      const index = Number(line.dataset.index)
      const height = line.offsetHeight
      if (current.each[index] !== height) {
        current.each[index] = height
        changed = true
      }
    }
    if (changed) {
      addUp(current)
      place(current)
      const start = (current.starts[reading] ?? 0) + Math.min(into, current.each[reading] ?? 0)
      if (Math.abs(start - frame.scrollTop) >= 1) frame.scrollTop = start
    }

    const view = frame.clientHeight
    const wanted = target.current
    if (wanted) {
      const start = current.starts[wanted.index] ?? 0
      const height = current.each[wanted.index] ?? 0
      if (start < frame.scrollTop || start + height > frame.scrollTop + view) frame.scrollTop = start - Math.max((view - height) / 2, 0)
    }
    /** The lines in view, with some room above and below. */
    const around = (room: number): Range => ({
      first: lineAt(current.starts, frame.scrollTop - room),
      end: lineAt(current.starts, frame.scrollTop + view + room) + 1,
    })
    const needed = around(view / 2)
    if (needed.first < range.first || needed.end > Math.min(range.end, count)) setRange(around(view))
    else arrive()
  }, [box, list, long, printing, count, lengths, wrap, range, arrive])

  useLayoutEffect(update)

  // The listeners stay, and always call the newest version.
  const newest = useRef(update)
  useLayoutEffect(() => {
    newest.current = update
  })

  useEffect(() => {
    const frame = box.current
    if (!long || !frame) return
    // At once, so that nobody sees an empty box while they scroll.
    const onScroll = (): void => flushSync(() => newest.current())
    const onPrint = (): void => {
      before.current = frame.scrollTop
      flushSync(() => setPrinting(true))
    }
    const afterPrint = (): void => flushSync(() => setPrinting(false))
    const observer = new ResizeObserver(() => newest.current())
    observer.observe(frame)
    frame.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('beforeprint', onPrint)
    window.addEventListener('afterprint', afterPrint)
    return () => {
      observer.disconnect()
      frame.removeEventListener('scroll', onScroll)
      window.removeEventListener('beforeprint', onPrint)
      window.removeEventListener('afterprint', afterPrint)
    }
  }, [box, long])

  const goTo = useCallback((wanted: LineTarget): void => {
    target.current = wanted
    newest.current()
  }, [])

  const first = long && !printing ? range.first : 0
  const end = Math.min(count, long ? (printing ? PAPER_LINES : range.end) : count)
  const rows = Array.from({ length: Math.max(end - first, 0) }, (_, index) => first + index)
  if (long && !printing) {
    rows.unshift(...pinned.filter((index) => index < first))
    rows.push(...pinned.filter((index) => index >= end && index < count))
  }
  return { rows, goTo }
}
