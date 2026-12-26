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
import { characterOf, DOT, digitsOf, formatOffset, type Move, numbersOf, stepTo, textOf, toHex } from './hex-bytes.ts'
import { asSeen } from './lines.ts'
import { UntrustedText } from './untrusted-text.tsx'

/*
 * Internal to /security: the table of HexView for one page of bytes. All places are offsets in the
 * file, never in the page, so the same table can show any part of a file of any size.
 */

/** Room for 16 bytes in a row, in rem. A box with less gets 8, with offset and text above them. */
const WIDE = 44
/** Values that the sentence below the table names at most. */
const NAMED = 16

const KEYS: ReadonlySet<string> = new Set<Move>(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])

/** A part of the file that the backend found. */
export interface Mark {
  /** The offset of its first byte. */
  offset: number
  /** How many bytes it has. */
  length: number
  /** What it is. */
  label: string
}

/** The box around the title and the bytes. */
export const FRAME = 'flex min-w-0 flex-col rounded-xl bg-card text-card-foreground ring-1 ring-border [--behind:var(--card)]'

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

/** One row: its offset, its bytes as numbers, and the same bytes as text. */
const Row = memo(function Row({
  bytes,
  offset,
  digits,
  perRow,
  from,
  to,
  stop,
  marks,
}: {
  /** The bytes of the row. */
  bytes: Uint8Array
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
  /** The marks of the table. */
  marks: readonly Mark[]
}): ReactElement {
  const { t } = useTranslation('ui')
  const wide = perRow === 16
  const cells = Array.from(bytes, (value, index) => {
    const at = offset + index
    const character = characterOf(value)
    const chosen = at >= from && at < to
    const marked = marks.some((mark) => at >= mark.offset && at < mark.offset + mark.length)
    const names = marks.filter((mark) => mark.offset === at).map((mark) => asSeen(mark.label))
    return {
      at,
      value,
      character: character ?? DOT,
      chosen,
      marked,
      name: [
        toHex(value),
        character === undefined
          ? t('security.hex.unprintable')
          : t('security.hex.character', { character: character === ' ' ? t('security.hex.space') : character }),
        t('security.hex.at', { offset: `0x${formatOffset(at, digits)}` }),
        ...names,
      ].join(', '),
      look: cn(
        value === 0 && 'text-muted-foreground',
        marked && !chosen && 'border-b-2 border-border bg-accent text-accent-foreground',
        // At the edge of the reversed ground the line would be lost.
        marked && chosen && 'underline decoration-2 underline-offset-4',
      ),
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
      {cells.map(({ at, value, chosen, marked, name, look }, index) => (
        <Fragment key={at}>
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
              'relative h-7 min-w-6 cursor-pointer text-center focus-visible:z-10 print:min-w-5',
              wide ? 'w-7' : 'order-3 flex items-center justify-center',
              // As high as the line of a mark, so that all numbers stand at the same height.
              (chosen || !marked) && 'pb-0.5',
              look,
              chosen && ['font-bold', REVERSED],
            )}
          >
            {toHex(value)}
          </td>
        </Fragment>
      ))}
      {wide && cells.length < perRow && <td aria-hidden="true" colSpan={perRow - cells.length + (cells.length <= 8 ? 1 : 0)} />}
      <td
        aria-hidden="true"
        className={cn('pb-0.5 whitespace-pre', wide ? 'w-full border-s border-border-quiet ps-4 pe-5' : 'order-2 col-span-3 w-[8ch] justify-self-end')}
      >
        {cells.map(({ at, character, chosen, look }) => (
          <span key={at} data-offset={at} className={cn('cursor-pointer', look, chosen && REVERSED_TEXT)}>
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

/** What `HexTable` shows. */
export interface HexTableProps {
  /** The bytes to show, a few hundred at most. Another array starts afresh, with nothing chosen. */
  bytes: Uint8Array
  /** The offset of the first one in the file, a multiple of 16. */
  start: number
  /** How many bytes the file has. */
  size: number
  /** What to mark, inside the file. */
  marks: readonly Mark[]
  /** The id of the title. */
  labelledBy: string
  /** The title, which stands above the table inside the same box. */
  children?: ReactNode | undefined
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

/**
 * The table, the sentence about what is chosen, and the marks in words.
 * @renders `<div>` with a `<table>`, a `<p>` and a `<ul>`
 */
export function HexTable({ bytes, start, size, marks, labelledBy, children }: HexTableProps): ReactElement {
  const { t } = useTranslation('ui')
  const box = useRef<HTMLDivElement>(null)
  const perRow = usePerRow(box)
  const [choice, setChoice] = useState<Choice>()
  const [copied, setCopied] = useState(false)
  const [before, setBefore] = useState(bytes)
  if (before !== bytes) {
    setBefore(bytes)
    setChoice(undefined)
    setCopied(false)
  }

  const end = start + bytes.length
  const digits = digitsOf(end - 1)
  const from = choice ? Math.min(choice.anchor, choice.current) : start
  const to = choice ? Math.max(choice.anchor, choice.current) + 1 : start
  const stop = choice?.current ?? start
  const picked = bytes.subarray(from - start, to - start)

  /** Where people are, for events that arrive before React has rendered. */
  const here = useRef<number>(undefined)
  const inside = useRef(false)
  const dragging = useRef(false)

  const focus = (at: number, preventScroll: boolean): void => box.current?.querySelector<HTMLElement>(`td[data-offset="${at}"]`)?.focus({ preventScroll })
  const choose = (anchor: number, current: number, preventScroll = false): void => {
    here.current = current
    setChoice({ anchor, current })
    setCopied(false)
    focus(current, preventScroll)
  }

  // Another file or another width replaces the byte that has the focus. People stay in the table.
  const shown = useRef(bytes)
  useLayoutEffect(() => {
    const other = shown.current !== bytes
    shown.current = bytes
    if (other) here.current = undefined
    if (inside.current && (other || document.activeElement === document.body)) focus(stop, true)
  })

  const onFocus = (event: FocusEvent): void => {
    inside.current = true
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
    window.addEventListener('mouseup', () => (dragging.current = false), { once: true })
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
    () => Array.from({ length: Math.ceil(bytes.length / perRow) }, (_, row) => bytes.subarray(row * perRow, (row + 1) * perRow)),
    [bytes, perRow],
  )
  const count = t('security.hex.chosen', { count: picked.length })
  const named = picked.subarray(0, NAMED)
  const more = picked.length > NAMED ? '…' : ''
  return (
    <>
      <div className={FRAME}>
        {children}
        <div ref={box} data-slot="hex-view-box" className="min-w-0 pb-1.5">
          {/* Numbers read from left to right in every language. */}
          <table
            // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: people choose bytes in it, as in the ARIA guide for grids
            role="grid"
            aria-labelledby={labelledBy}
            aria-readonly="true"
            aria-multiselectable="true"
            aria-rowcount={Math.ceil(size / perRow)}
            dir="ltr"
            data-slot="hex-view-table"
            className={cn('w-full border-separate border-spacing-0 font-mono text-mono select-none', perRow === 8 && 'block')}
            onFocus={onFocus}
            onBlur={() => {
              inside.current = false
            }}
            onKeyDown={onKeyDown}
            onMouseDown={onMouseDown}
            onMouseOver={onMouseOver}
            onClick={onClick}
          >
            {perRow === 16 && <Head />}
            <tbody className={cn(perRow === 8 && 'block')}>
              {rows.map((row, index) => {
                const offset = start + index * perRow
                const clip = (at: number): number => Math.min(Math.max(at, offset), offset + perRow)
                return (
                  <Row
                    key={offset}
                    bytes={row}
                    offset={offset}
                    digits={digits}
                    perRow={perRow}
                    from={clip(from)}
                    to={clip(to)}
                    stop={stop === clip(stop) && stop < offset + perRow ? stop : undefined}
                    marks={marks}
                  />
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex min-h-5 flex-col gap-2 font-body text-label">
        {choice && (
          <p data-slot="hex-view-choice" className="border-s-4 border-foreground ps-3 wrap-break-word">
            {t('security.hex.offset')} 0x{formatOffset(from, digits)}, {count}: {numbersOf(named)}
            {more && ` ${more}`}
            {/* An address in the file must not be copied with it. */}
            <span className="select-none">, {t('security.hex.asText', { text: `${textOf(named)}${more}` })}.</span>
          </p>
        )}
        <p role="status" className={cn(copied ? 'ps-4 print:hidden' : 'sr-only')}>
          {copied ? t('copyButton.copied') : picked.length > 1 ? count : ''}
        </p>
        {marks.length > 0 && (
          <ul data-slot="hex-view-marks" className="flex list-none flex-col gap-1 ps-4">
            {marks.map((mark, index) => {
              const [first, last] = [Math.max(mark.offset, start), Math.min(mark.offset + mark.length, end) - 1]
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: two marks can be the same
                <li key={index} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="min-w-0">
                    {t('security.hex.marked')} <UntrustedText text={mark.label} className="font-bold" />
                    {`, ${t('security.hex.range', { count: mark.length, offset: `0x${formatOffset(mark.offset, digits)}` })}`}
                  </span>
                  {first <= last && (
                    <Button
                      variant="secondary"
                      className="px-2 py-0.5 print:hidden"
                      aria-label={`${t('security.hex.show')}: ${asSeen(mark.label)}`}
                      onClick={() => choose(last, first)}
                    >
                      {t('security.hex.show')}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}
