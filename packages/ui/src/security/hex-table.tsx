import {
  type FocusEvent,
  Fragment,
  type KeyboardEvent,
  type MouseEvent,
  memo,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { cn } from '../lib/cn.ts'
import { commaOf, localeOf } from '../lib/locale.ts'
import { heightBelow, scrollerOf } from '../lib/scroller.ts'
import { characterOf, DOT, digitsOf, formatOffset, type HexViewRange, type Mark, type Move, marksIn, numbersOf, stepTo, textOf, toHex } from './hex-bytes.ts'
import type { Place, Problem } from './hex-pages.ts'

/*
 * Internal to /security: the table of HexView for one page of bytes. All places are offsets in the
 * file, never in the page, so the same table can show any part of a file of any size.
 */

/** Room for 16 bytes in a row, in rem. A box with less gets 8, with offset and text above them. */
const WIDE = 44
/** Values that the sentence below the table names at most. */
const NAMED = 16

const KEYS: ReadonlySet<string> = new Set<Move>(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])

const NONE = new Uint8Array()

/** The box around the title and the bytes. */
const FRAME = 'flex min-w-0 flex-col rounded-xl bg-card text-card-foreground ring-1 ring-border [--behind:var(--card)]'

/** What is chosen: from the byte where it began to the one people are at, in either direction. */
interface Choice {
  /** Where it began. */
  anchor: number
  /** Where people are. */
  current: number
}

const REVERSED = 'bg-foreground text-background'
/** The text side has no ARIA state that the shared rules for contrast themes could follow. */
const REVERSED_TEXT = `${REVERSED} forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none`

/**
 * What the app marks: the neutral ground of a marked line in CodeEditorView, and a line that needs no colour. It has the
 * colour of the number, so it also shows on a chosen byte, in a contrast theme and on paper.
 */
const MARKED =
  "relative bg-accent text-accent-foreground after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0.5 after:border-b-2 after:border-current after:content-['']"

/** One row: its offset, its bytes as numbers, and the same bytes as text. While they load, both sides are empty. */
const Row = memo(function Row({
  bytes,
  length,
  offset,
  digits,
  perRow,
  from,
  to,
  stop,
  marks,
}: {
  /** The bytes of the row, once they are there. */
  bytes: Uint8Array | undefined
  /** How many it has. */
  length: number
  /** The offset of the first one. */
  offset: number
  /** How many digits an offset has. */
  digits: number
  /** How many bytes a full row has. */
  perRow: number
  /** The first chosen byte of the row. */
  from: number
  /** The byte after the last chosen one. The same as `from` if none is chosen. */
  to: number
  /** The byte that Tab goes to, if it is in this row. */
  stop: number | undefined
  /** The marks that touch the row. The same array as long as the app marks the same. */
  marks: readonly Mark[] | undefined
}): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const comma = commaOf(localeOf(i18n.language))
  const wide = perRow === 16
  const cells = Array.from({ length }, (_, index) => {
    const at = offset + index
    const chosen = at >= from && at < to
    const value = bytes?.[index]
    // Two ranges may say the same about a byte. Once is enough to hear.
    const labels = new Set(marks?.filter((mark) => at >= mark.from && at < mark.to).map(({ label }) => label))
    const marked = labels.size > 0
    const place = [t('security.hex.at', { offset: `0x${formatOffset(at, digits)}` }), ...labels].join(comma)
    if (value === undefined) return { at, number: '', character: ' ', chosen, marked, name: `${t('spinner.loading')}${comma}${place}`, look: false as const }
    const character = characterOf(value)
    return {
      at,
      number: toHex(value),
      character: character ?? DOT,
      chosen,
      marked,
      name: [
        toHex(value),
        character === undefined
          ? t('security.hex.unprintable')
          : t('security.hex.character', { character: character === ' ' ? t('security.hex.space') : character }),
        place,
      ].join(comma),
      look: value === 0 && 'text-muted-foreground',
    }
  })
  return (
    <tr
      // biome-ignore lint/a11y/noRedundantRoles: laid out as a grid on a phone, it is no row for the browser any more
      role="row"
      aria-rowindex={Math.floor(offset / perRow) + 1}
      className={cn('print:break-inside-avoid', !wide && 'grid grid-cols-8 px-3 pt-1.5')}
    >
      <td aria-hidden="true" className={cn('pb-0.5 text-muted-foreground', wide ? 'ps-5 pe-4' : 'order-1 col-span-5')}>
        {formatOffset(offset, digits)}
      </td>
      {/* Keyed by their place in the row: the next page takes the same elements, and the focus stays. */}
      {cells.map(({ at, number, chosen, marked, name, look }, index) => (
        <Fragment key={at - offset}>
          {wide && index === 8 && <td aria-hidden="true" className="w-2 min-w-2" />}
          <td
            // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a cell of a grid takes the focus, and paper needs a real table
            role="gridcell"
            tabIndex={at === stop ? 0 : -1}
            aria-selected={chosen}
            aria-label={name}
            data-offset={at}
            data-marked={marked || undefined}
            className={cn(
              'relative h-7 min-w-6 cursor-pointer pb-0.5 text-center focus-visible:z-10 print:min-w-5',
              wide ? 'w-7' : 'order-3 flex items-center justify-center',
              look,
              marked && MARKED,
              chosen && ['font-bold', REVERSED],
            )}
          >
            {number}
          </td>
        </Fragment>
      ))}
      {wide && cells.length < perRow && <td aria-hidden="true" colSpan={perRow - cells.length + (cells.length <= 8 ? 1 : 0)} />}
      <td
        aria-hidden="true"
        className={cn('pb-0.5 whitespace-pre', wide ? 'w-full border-s border-border-quiet ps-4 pe-5' : 'order-2 col-span-3 w-[8ch] justify-self-end')}
      >
        {cells.map(({ at, character, chosen, marked, look }) => (
          <span
            key={at - offset}
            data-offset={at}
            data-marked={marked || undefined}
            className={cn('cursor-pointer', look, marked && ['pb-1', MARKED], chosen && REVERSED_TEXT)}
          >
            {character}
          </span>
        ))}
      </td>
    </tr>
  )
})

/** The head of the columns. Screen readers hear the whole offset with each byte instead. */
function Head(): ReactElement {
  const { t } = useTranslation('ui')
  const cell = 'h-9 border-b border-border-quiet font-normal'
  return (
    <thead aria-hidden="true" className="text-muted-foreground">
      <tr>
        <th className={cn(cell, 'ps-5 pe-4 text-start')}>{t('security.hex.offset')}</th>
        {Array.from({ length: 16 }, (_, index) => toHex(index)).map((column, index) => (
          <Fragment key={column}>
            {index === 8 && <th className={cn(cell, 'w-2 min-w-2')} />}
            <th className={cell}>{column}</th>
          </Fragment>
        ))}
        <th className={cn(cell, 'border-s ps-4 pe-5 text-start')}>{t('security.hex.text')}</th>
      </tr>
    </thead>
  )
}

/** What the marks in the page mean, for people who see them. Screen readers hear it with each byte too. */
function Marks({ marks, digits }: { marks: readonly Mark[]; digits: number }): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const place = (offset: number): string => `0x${formatOffset(offset, digits)}`
  return (
    <ul
      // biome-ignore lint/a11y/noRedundantRoles: Safari forgets that a list without bullets is one
      role="list"
      aria-label={t('security.hex.marks')}
      data-slot="hex-view-marks"
      className="flex list-none flex-col gap-1 border-b border-border px-5 py-3 font-body text-label"
    >
      {marks.map(({ first, last, label }) => (
        <li key={`${first} ${last} ${label}`} className="wrap-anywhere">
          <span className="font-bold">{label}</span>
          {commaOf(localeOf(i18n.language))}
          {first === last ? t('security.hex.at', { offset: place(first) }) : t('security.hex.fromTo', { first: place(first), last: place(last) })}
        </li>
      ))}
    </ul>
  )
}

/** What `HexTable` shows. */
export interface HexTableProps {
  /** The bytes of the page. Left out while they load, or if there is a `problem`. */
  bytes?: Uint8Array | undefined
  /** How many bytes the page has, also while they load. */
  length: number
  /** Where people are. Another place starts afresh, with nothing or one byte chosen. */
  place: Place
  /** How many bytes the file has, if that is known. */
  size: number | undefined
  /** What the app marks, anywhere in the file. Keep the same array as long as it says the same. */
  ranges?: readonly HexViewRange[] | undefined
  /** Why there are no bytes. */
  problem?: Problem | undefined
  /** Asks for the bytes again. */
  onRetry?: (() => void) | undefined
  /** Goes to the page after or before, at the byte people are at. Returns `false` if there is none. */
  onTurn?: ((step: 1 | -1, at: number) => boolean) | undefined
  /** What to announce until people choose something, such as the bytes shown now. */
  news?: string | undefined
  /** The id of the title. */
  labelledBy: string
  /** The title, which stands above the table inside the same box. */
  children?: ReactNode | undefined
  /** What stands below the table inside the box, for a narrow or a wide one. */
  footer?: ((narrow: boolean) => ReactNode) | undefined
}

/** How many bytes fit beside each other. */
function usePerRow(box: RefObject<HTMLElement | null>): 8 | 16 {
  const [perRow, setPerRow] = useState<8 | 16>(16)
  useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    // In rem, so that larger letters in the browser's settings get the room they need.
    const look = (): void => setPerRow(element.clientWidth >= WIDE * Number.parseFloat(getComputedStyle(document.documentElement).fontSize) ? 16 : 8)
    look()
    const observer = new ResizeObserver(look)
    observer.observe(element)
    return () => observer.disconnect()
  }, [box])
  return perRow
}

const offsetOf = (target: EventTarget): number | undefined => {
  const at = target instanceof Element ? target.closest<HTMLElement>('[data-offset]')?.dataset.offset : undefined
  return at === undefined ? undefined : Number(at)
}

/** Room between a byte and the sentence that lies over the table, for the focus ring. */
const RING = 4
/** What else stays at the bottom of the window. */
const BARS = '[data-slot="bottom-nav"], [data-slot="action-bar"][data-open]'

/**
 * Keeps the sentence above the bars at the bottom of the window.
 * @param line - the sentence
 * @param active - whether it lies over the table
 * @param onMove - called when it may have moved
 */
function useAboveBars(line: RefObject<HTMLElement | null>, active: boolean, onMove: () => void): void {
  const newest = useRef(onMove)
  useLayoutEffect(() => {
    newest.current = onMove
  })
  useLayoutEffect(() => {
    const element = line.current
    if (!active || !element) return
    const scroller = scrollerOf(element)
    let frame = 0
    const measure = (): void => {
      element.style.setProperty('--hex-view-below', `${heightBelow(scroller, BARS)}px`)
      newest.current()
    }
    // In the next frame, because ActionBar first has to find its own place above BottomNav.
    const later = (): void => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const sizes = new ResizeObserver(later)
    const watch = (): void => {
      sizes.disconnect()
      sizes.observe(element)
      for (const bar of scroller.querySelectorAll(BARS)) sizes.observe(bar)
    }
    // A bar can come and go while something is chosen.
    const bars = new MutationObserver((changes) => {
      if (changes.every(({ target }) => element.parentElement?.contains(target))) return
      watch()
      later()
    })
    bars.observe(scroller, { childList: true, subtree: true, attributeFilter: ['data-open'] })
    window.addEventListener('resize', later)
    watch()
    measure()
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      bars.disconnect()
      window.removeEventListener('resize', later)
    }
  }, [line, active])
}

/**
 * One page of a file, or why it is not there, and the sentence about what is chosen.
 * @renders `<div>` with a `<table>`, and a `<p>`
 */
export function HexTable({
  bytes,
  length,
  place,
  size,
  ranges,
  problem,
  onRetry,
  onTurn,
  news = '',
  labelledBy,
  children,
  footer,
}: HexTableProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const comma = commaOf(localeOf(i18n.language))
  const box = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const perRow = usePerRow(box)
  const narrow = perRow === 8
  const begin = place.chosen ? { anchor: place.at, current: place.at } : undefined
  const [choice, setChoice] = useState<Choice | undefined>(begin)
  const [copied, setCopied] = useState(false)
  /** The news people have heard before they chose something. */
  const [heard, setHeard] = useState<string>()
  const [before, setBefore] = useState(place)
  if (before !== place) {
    setBefore(place)
    setChoice(begin)
    setCopied(false)
    setHeard(undefined)
  }

  const { start } = place
  const end = start + length
  const digits = digitsOf((size ?? end) - 1)
  const from = choice ? Math.min(choice.anchor, choice.current) : start
  const to = choice ? Math.max(choice.anchor, choice.current) + 1 : start
  const stop = choice?.current ?? place.at
  const picked = (bytes ?? NONE).subarray(from - start, to - start)

  /** Where people are, for events that arrive before React has rendered. */
  const here = useRef<number>(undefined)
  const inside = useRef(false)
  const dragging = useRef(false)

  const cellAt = (at: number | undefined): HTMLElement | null | undefined => box.current?.querySelector<HTMLElement>(`td[data-offset="${at}"]`)
  const focus = (at: number, preventScroll: boolean): void => cellAt(at)?.focus({ preventScroll })
  const choose = (anchor: number, current: number, preventScroll = false): void => {
    here.current = current
    setChoice({ anchor, current })
    setCopied(false)
    setHeard(news)
    focus(current, preventScroll)
  }

  const overTable = narrow && picked.length > 0
  /** Scrolls if the sentence lies over the byte with the focus. */
  const uncover = (): void => {
    const cell = cellAt(here.current)
    // While the mouse is down, another byte would come under it and be chosen too.
    if (!line.current || !cell || cell !== document.activeElement || dragging.current || getComputedStyle(line.current).position !== 'sticky') return
    const { top, bottom } = cell.getBoundingClientRect()
    const over = line.current.getBoundingClientRect()
    if (bottom + RING > over.top && top < over.bottom) scrollerOf(cell).scrollBy({ top: bottom + 2 * RING - over.top, behavior: 'instant' })
  }
  useAboveBars(line, overTable, uncover)

  const seen = useRef(place)
  const reached = useRef<Place>(undefined)
  useLayoutEffect(() => {
    const moved = seen.current !== place
    seen.current = place
    if (moved) here.current = place.chosen ? place.at : undefined
    // Another page, file or width, or an error, can take away what has the focus. People stay in the table.
    if (inside.current && (moved || !box.current?.contains(document.activeElement))) {
      const target = cellAt(stop) ?? box.current?.querySelector('button') ?? box.current
      if (target === box.current && target) target.tabIndex = -1
      target?.focus({ preventScroll: true })
    }
    if (place.arrive && bytes && reached.current !== place) {
      reached.current = place
      const active = document.activeElement
      if (place.arrive === 'scroll') cellAt(place.at)?.scrollIntoView({ block: 'nearest' })
      // Not if people have gone on to something else while the page was loading.
      else if (active === document.body || box.current?.closest('section')?.contains(active)) focus(place.at, false)
    }
    uncover()
  })

  // React sends no blur for an element it removes itself, so `inside` stays true for that.
  const presence = {
    onFocus: (): void => {
      inside.current = true
    },
    onBlur: (): void => {
      inside.current = false
    },
  }
  const onFocus = (event: FocusEvent): void => {
    presence.onFocus()
    // The browser copies what is selected in the page. From here on that would be the wrong thing.
    document.getSelection()?.removeAllRanges()
    const at = offsetOf(event.target)
    if (at !== undefined && at !== here.current) choose(at, at, true)
  }
  const onKeyDown = (event: KeyboardEvent): void => {
    const ends = event.key === 'Home' || event.key === 'End'
    // Everything else with these keys belongs to the browser, such as going back.
    if (!KEYS.has(event.key) || event.altKey || ((event.ctrlKey || event.metaKey) && !ends)) return
    event.preventDefault()
    const turns = !event.shiftKey && (event.key === 'PageUp' || event.key === 'PageDown')
    if (turns && onTurn?.(event.key === 'PageUp' ? -1 : 1, stop)) return
    const move = event.ctrlKey || event.metaKey ? (event.key === 'Home' ? 'First' : 'Last') : (event.key as Move)
    const next = stepTo(move, stop, { start, end, perRow })
    choose(event.shiftKey ? (choice?.anchor ?? stop) : next, next)
  }
  const onMouseDown = (event: MouseEvent): void => {
    const at = offsetOf(event.target)
    if (at === undefined || event.button !== 0) return
    // Otherwise the focus would leave again when somebody presses on the side with the text.
    event.preventDefault()
    dragging.current = true
    const onUp = (): void => {
      dragging.current = false
      uncover()
    }
    window.addEventListener('mouseup', onUp, { once: true })
    choose(event.shiftKey ? (choice?.anchor ?? at) : at, at, true)
  }
  const onMouseOver = (event: MouseEvent): void => {
    const at = offsetOf(event.target)
    if (dragging.current && at !== undefined && at !== choice?.current) choose(choice?.anchor ?? at, at, true)
  }
  const onClick = (event: MouseEvent): void => {
    const at = offsetOf(event.target)
    // Without a press before it: a screen reader or a voice command.
    if (event.detail === 0 && at !== undefined) choose(at, at)
  }
  // Firefox sends the copy to the page, and not to the byte with the focus, when no text is selected.
  const newest = useRef(picked)
  useLayoutEffect(() => {
    newest.current = picked
  })
  useEffect(() => {
    const onCopy = (event: ClipboardEvent): void => {
      if (!inside.current || newest.current.length === 0 || event.defaultPrevented) return
      event.preventDefault()
      event.clipboardData?.setData('text/plain', numbersOf(newest.current))
      setCopied(true)
    }
    document.addEventListener('copy', onCopy)
    return () => document.removeEventListener('copy', onCopy)
  }, [])

  const rows = useMemo(
    () => Array.from({ length: Math.ceil(length / perRow) }, (_, row) => bytes?.subarray(row * perRow, (row + 1) * perRow)),
    [bytes, length, perRow],
  )
  const marks = useMemo(() => marksIn(ranges, { start, end }, size), [ranges, start, end, size])
  const marksOfRows = useMemo(
    () =>
      Array.from({ length: Math.ceil(length / perRow) }, (_, row) => {
        const offset = start + row * perRow
        const inRow = marks.filter(({ from, to }) => from < offset + perRow && to > offset)
        // Nothing at all for most rows, so that other marks don't draw them again.
        return inRow.length > 0 ? inRow : undefined
      }),
    [marks, start, length, perRow],
  )
  const count = t('security.hex.chosen', { count: picked.length })
  const named = picked.subarray(0, NAMED)
  const more = picked.length > NAMED ? '…' : ''
  const status = copied ? t('copyButton.copied') : picked.length > 1 ? count : news === heard ? '' : news
  const said = (
    <div
      ref={line}
      data-slot="hex-view-said"
      className={cn(
        'flex flex-col gap-2 font-body text-label',
        !narrow && 'min-h-5',
        // On a phone the table is higher than the window, so the sentence stays in view while the table does.
        overTable && [
          'sticky bottom-[max(var(--hex-view-below,0px),env(safe-area-inset-bottom))] z-10 border-t border-border bg-card px-3 py-3',
          // The end of the box, if nothing follows.
          !footer && 'rounded-b-xl',
          // Zoomed in a lot, it would leave no room for the table.
          '[@media(max-height:30rem)]:static print:static',
        ],
      )}
    >
      {picked.length > 0 && (
        <p data-slot="hex-view-choice" className="border-s-4 border-foreground ps-3 wrap-break-word">
          {t('security.hex.offset')} 0x{formatOffset(from, digits)}
          {comma}
          {count}: {numbersOf(named)}
          {more && ` ${more}`}
          {/* An address in the file must not be copied with it. */}
          <span className="select-none">
            {comma}
            {t('security.hex.asText', { text: `${textOf(named)}${more}` })}.
          </span>
        </p>
      )}
      <p role="status" data-slot="hex-view-status" className={cn(copied ? 'ps-4 print:hidden' : 'sr-only')}>
        {status}
      </p>
    </div>
  )
  return (
    <>
      <div className={FRAME}>
        {children}
        {!problem && marks.length > 0 && <Marks marks={marks} digits={digits} />}
        <div ref={box} data-slot="hex-view-box" className="min-w-0">
          {problem ? (
            <div data-slot="hex-view-problem" className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 font-body text-label">
              <p>{t(`security.hex.${problem}`)}</p>
              <Button variant="secondary" onClick={onRetry} {...presence}>
                {t('chart.failed.retry')}
              </Button>
            </div>
          ) : length === 0 ? (
            <p className="px-5 py-4 font-body text-label">{t('security.hex.empty')}</p>
          ) : (
            // Numbers read from left to right in every language.
            <table
              // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: people choose bytes in it, as in the ARIA guide for grids
              role="grid"
              aria-labelledby={labelledBy}
              aria-readonly="true"
              aria-multiselectable="true"
              aria-busy={bytes ? undefined : true}
              aria-rowcount={size === undefined ? -1 : Math.ceil(size / perRow)}
              dir="ltr"
              data-slot="hex-view-table"
              className={cn('mb-1.5 w-full border-separate border-spacing-0 font-mono text-mono select-none', narrow && 'block')}
              onFocus={onFocus}
              onBlur={presence.onBlur}
              onKeyDown={onKeyDown}
              onMouseDown={onMouseDown}
              onMouseOver={onMouseOver}
              onClick={onClick}
            >
              {!narrow && <Head />}
              <tbody className={cn(narrow && 'block')}>
                {rows.map((row, index) => {
                  const offset = start + index * perRow
                  const clip = (at: number): number => Math.min(Math.max(at, offset), offset + perRow)
                  return (
                    <Row
                      key={offset - start}
                      bytes={row}
                      length={Math.min(perRow, end - offset)}
                      offset={offset}
                      digits={digits}
                      perRow={perRow}
                      from={clip(from)}
                      to={clip(to)}
                      stop={stop === clip(stop) && stop < offset + perRow ? stop : undefined}
                      marks={marksOfRows[index]}
                    />
                  )
                })}
              </tbody>
            </table>
          )}
          {narrow && said}
        </div>
        {footer?.(narrow)}
      </div>
      {!narrow && said}
    </>
  )
}
