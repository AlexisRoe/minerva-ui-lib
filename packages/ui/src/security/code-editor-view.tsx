import { ChevronDown, ChevronUp, Copy } from 'lucide-react'
import {
  type ComponentProps,
  type KeyboardEvent,
  memo,
  type ReactElement,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { Heading, type HeadingLevel } from '../components/heading.tsx'
import { IconButton } from '../components/icon-button.tsx'
import { SearchField } from '../components/search-field.tsx'
import { useCopyToClipboard } from '../hooks/use-copy-to-clipboard.ts'
import { cn } from '../lib/cn.ts'
import { shallowEqual } from '../lib/shallow-equal.ts'
import { useLineCopy } from './line-copy.ts'
import { type LineTarget, useLineWindow } from './line-window.ts'
import { findLines, isLong, keepStart, LINE_START, LINE_STEP, missingCharacters, splitLines } from './lines.ts'
import { UntrustedText } from './untrusted-text.tsx'

/*
 * shadcn has no such view. Closed on purpose (spec 6.2): strings, not children, and every line goes
 * through UntrustedText, without a way around it. It never works out which lines are evidence
 * (ADR 0026). How only the lines in view are in the page: ADR 0052.
 */

/** Lines shown at most. Browsers cannot draw a box of any height. */
const MOST_LINES = 200_000
/** How far the search opens a line by itself, in characters. */
const SEARCH_OPENS = 50_000
/** Room for the number, by its digits. */
const GUTTERS = [
  'grid-cols-[2.5rem_minmax(0,1fr)]',
  'grid-cols-[3rem_minmax(0,1fr)]',
  'grid-cols-[3.5rem_minmax(0,1fr)]',
  'grid-cols-[4rem_minmax(0,1fr)]',
  'grid-cols-[5rem_minmax(0,1fr)]',
] as const

/** Every prop of `<section>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type CodeEditorViewProps = Omit<ComponentProps<'section'>, 'title' | 'children' | 'dangerouslySetInnerHTML' | 'dir'> &
  (
    | {
        /** The whole text, exactly as it arrived. It is split at its line ends. Give this or `lines`. */
        text: string
        lines?: undefined
      }
    | {
        /** The lines, if your backend has split the text already. Give this or `text`. */
        lines: readonly string[]
        text?: undefined
      }
  ) & {
    /** What the lines are, in your own words, such as "Header of the email". Never text from an email. */
    title: string
    /**
     * The place of the title in the outline of the page. It looks the same at every level.
     * @default 2
     */
    level?: HeadingLevel | undefined
    /** The numbers of the lines to mark, as shown beside them. Your backend decides which. */
    markedLines?: readonly number[] | undefined
    /**
     * What a mark means, said to screen readers after the number.
     * @default 'evidence'
     */
    markLabel?: string | undefined
    /**
     * Breaks long lines. Without it they scroll sideways, and the end of an address can be out of sight.
     * @default true
     */
    wrap?: boolean | undefined
    /**
     * The number of the first line, for a part of a longer text.
     * @default 1
     */
    firstLine?: number | undefined
    /**
     * How many lines high the view gets before it scrolls in its own box. Left out, a text has its
     * full height, and a long one is 20 lines high. Nothing is cut off.
     */
    maxLines?: number | undefined
    /** The number of a line to bring into view, such as the first one of the chosen finding. It scrolls each time the number changes. */
    scrollToLine?: number | undefined
    /**
     * Shows a button that copies the exact text, with a warning. The copy holds working addresses.
     * @default false
     */
    copyable?: boolean | undefined
  }

/** One line: its number, then its text. */
const Line = memo(function Line({
  index,
  number,
  line,
  most,
  mark,
  current,
  wrap,
  gutter,
  total,
  onMore,
}: {
  /** Its place in the text, from 0. */
  index: number
  /** The number people see. */
  number: number
  /** The whole line, as it arrived. */
  line: string
  /** How much of it to show. */
  most: number
  /** What the mark means, if it has one. */
  mark: string | undefined
  /** Whether the search is at this line. */
  current: boolean
  /** Whether it wraps. */
  wrap: boolean
  /** The class for the width of the numbers. */
  gutter: string
  /** How many lines there are, if some are not in the page. */
  total: number | undefined
  /** Shows more of it. */
  onMore: (index: number) => void
}): ReactElement {
  const { t } = useTranslation('ui')
  const shown = keepStart(line, most)
  const missing = useMemo(() => missingCharacters(line, shown), [line, shown])
  return (
    <li
      data-slot="code-editor-view-line"
      data-index={index}
      data-line={number}
      data-marked={mark !== undefined || undefined}
      aria-current={current || undefined}
      aria-setsize={total}
      aria-posinset={total === undefined ? undefined : index + 1}
      className={cn(
        'grid shrink-0 print:mt-0! print:break-inside-avoid',
        gutter,
        mark !== undefined && 'bg-accent text-accent-foreground',
        current && 'ring-2 ring-ring ring-inset',
      )}
    >
      <span
        className={cn(
          'py-1.5 pe-2 text-end select-none',
          !wrap && 'sticky left-0',
          mark === undefined
            ? 'bg-card text-muted-foreground'
            : 'bg-primary font-bold text-primary-foreground forced-colors:bg-[CanvasText] forced-colors:text-[Canvas] forced-colors:forced-color-adjust-none',
        )}
      >
        {number}
        {mark !== undefined && <span className="sr-only">, {mark}</span>}
      </span>
      <div data-slot="code-editor-view-text" className="min-w-0 px-3 py-1.5">
        <UntrustedText text={shown} maxLength={shown.length} className={wrap ? 'wrap-anywhere whitespace-pre-wrap' : 'whitespace-pre'} />
        {missing > 0 && (
          <span className="font-body whitespace-normal select-none">
            <span aria-hidden="true">…</span> <span className="text-caption">{t('security.code.missing', { count: missing })}</span>{' '}
            <Button
              variant="ghost"
              className="px-2 py-0.5 print:hidden"
              aria-label={t('security.code.moreOfLine', { line: number })}
              onClick={() => onMore(index)}
            >
              {t('security.code.more')}
            </Button>
          </span>
        )}
      </div>
    </li>
  )
})

/** Finds words in a text of which only a part is in the page. */
function Search({
  id,
  lines,
  firstLine,
  onFind,
}: {
  /** The id of the list it searches. */
  id: string
  /** The lines, whole. */
  lines: readonly string[]
  /** The number of the first line. */
  firstLine: number
  /** Shows a line, and tells whether the words in it can be seen. `undefined` if there is none. */
  onFind: (found: { index: number; words: string } | undefined) => boolean
}): ReactElement {
  const { t } = useTranslation('ui')
  const [words, setWords] = useState('')
  const [found, setFound] = useState<readonly number[]>([])
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(true)

  const show = (list: readonly number[], next: number, wanted: string): void => {
    const index = list[next]
    setAt(next)
    setSeen(onFind(index === undefined ? undefined : { index, words: wanted }))
  }
  const change = (next: string): void => {
    const list = findLines(lines, next)
    setWords(next)
    setFound(list)
    show(list, 0, next)
  }
  const step = (by: number): void => {
    if (found.length > 0) show(found, (at + by + found.length) % found.length, words)
  }
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return
    // Never sends a form around it.
    event.preventDefault()
    step(event.shiftKey ? -1 : 1)
  }
  const label = t('security.code.search', { lines: lines.length })
  const index = found[at]
  return (
    <search data-slot="code-editor-view-search" className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-3 print:hidden">
      <SearchField
        aria-label={label}
        aria-controls={id}
        placeholder={label}
        autoComplete="off"
        spellCheck={false}
        value={words}
        onValueChange={change}
        onKeyDown={onKeyDown}
        className="max-w-sm grow basis-60"
      />
      <IconButton aria-label={t('security.code.previous')} disabled={found.length < 2} onClick={() => step(-1)}>
        <ChevronUp aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
      </IconButton>
      <IconButton aria-label={t('security.code.next')} disabled={found.length < 2} onClick={() => step(1)}>
        <ChevronDown aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
      </IconButton>
      <p role="status" className="min-h-5 grow basis-40 font-body text-label">
        {words !== '' && index === undefined && t('security.code.notFound')}
        {index !== undefined && t('security.code.found', { at: at + 1, count: found.length, line: firstLine + index })}
        {index !== undefined && !seen && ` ${t('security.code.deeper')}`}
      </p>
    </search>
  )
}

type LinesProps = Pick<CodeEditorViewProps, 'markedLines' | 'markLabel' | 'maxLines' | 'scrollToLine'> & {
  /** The lines to show. */
  lines: readonly string[]
  /** The exact text, for the copy button. `undefined` without one. */
  exact: string | undefined
  /** How many lines the text has, shown or not. */
  total: number
  /** The number of the first line. */
  first: number
  wrap: boolean
  /** The id of the title. */
  titleId: string
}

/** Whether something in the box is out of sight, so that it needs the focus to be scrolled with keys. */
function useScrolls(box: RefObject<HTMLElement | null>, list: RefObject<HTMLElement | null>): boolean {
  const [scrolls, setScrolls] = useState(false)
  useLayoutEffect(() => {
    const frame = box.current
    if (!frame || !list.current) return
    const look = (): void => setScrolls(frame.scrollWidth > frame.clientWidth || frame.scrollHeight > frame.clientHeight)
    look()
    const observer = new ResizeObserver(look)
    observer.observe(frame)
    observer.observe(list.current)
    return () => observer.disconnect()
  }, [box, list])
  return scrolls
}

/** Everything below the title. A new text starts it afresh. */
function Lines({ lines, exact, total, first, wrap, titleId, markedLines, markLabel, maxLines, scrollToLine }: LinesProps): ReactElement {
  const { t } = useTranslation('ui')
  const listId = useId()
  const long = useMemo(() => isLong(lines), [lines])
  const [opened, setOpened] = useState<ReadonlyMap<number, number>>(new Map())
  const [current, setCurrent] = useState<number>()
  const [note, setNote] = useState<'copied' | 'partly' | 'failed'>()
  const [, copy] = useCopyToClipboard()

  const lengths = useMemo(() => lines.map((line, index) => Math.min(line.length, opened.get(index) ?? LINE_START)), [lines, opened])
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const pinned = useLineCopy({ box, list, lines, long, onCopy: setNote })
  const { rows, goTo } = useLineWindow({ box, list, lengths, long, wrap, pinned })
  const scrolls = useScrolls(box, list) || long

  useLayoutEffect(() => {
    if (maxLines !== undefined) box.current?.style.setProperty('--max-lines', String(maxLines))
    else box.current?.style.removeProperty('--max-lines')
  }, [maxLines])

  // The first time only the box scrolls: a page that has just opened should not jump.
  const last = useRef<number>(undefined)
  useEffect(() => {
    const before = last.current
    last.current = scrollToLine ?? Number.NaN
    if (scrollToLine === undefined || before === scrollToLine) return
    const index = scrollToLine - first
    if (index in lines) goTo({ index, page: before !== undefined })
  }, [scrollToLine, first, lines, goTo])

  const onMore = useCallback((index: number): void => {
    flushSync(() => setOpened((now) => new Map(now).set(index, (now.get(index) ?? LINE_START) + LINE_STEP)))
    // The button is gone once nothing is missing, and the focus with it.
    if (document.activeElement !== document.body) return
    const text = list.current?.querySelector<HTMLElement>(`[data-index="${index}"] [data-slot="code-editor-view-text"]`)
    if (!text) return
    text.tabIndex = -1
    text.focus({ preventScroll: true })
  }, [])

  const onFind = (found: { index: number; words: string } | undefined): boolean => {
    setCurrent(found?.index)
    if (!found) return true
    const { index, words } = found
    const line = lines[index] ?? ''
    const offset = line.toLowerCase().indexOf(words.toLowerCase())
    const end = offset + words.length
    const target: LineTarget = { index, offset }
    const seen = end <= Math.max(SEARCH_OPENS, opened.get(index) ?? 0)
    if (seen && end > (opened.get(index) ?? LINE_START)) {
      const most = LINE_START + Math.ceil((end - LINE_START) / LINE_STEP) * LINE_STEP
      flushSync(() => setOpened((now) => new Map(now).set(index, most)))
    }
    goTo(target)
    return seen
  }

  const marks = useMemo(() => new Set(markedLines), [markedLines])
  const mark = markLabel ?? t('security.code.mark')
  const gutter = GUTTERS[Math.min(Math.max(String(first + lines.length - 1).length - 3, 0), GUTTERS.length - 1)] ?? GUTTERS[0]
  const focusable = scrolls ? { role: 'group', tabIndex: 0, 'aria-labelledby': titleId } : {}

  if (lines.length === 0) return <p className="px-5 py-4 font-body text-label text-muted-foreground">{t('security.code.empty')}</p>
  return (
    <>
      {long && <Search id={listId} lines={lines} firstLine={first} onFind={onFind} />}
      <div
        ref={box}
        data-slot="code-editor-view-box"
        className={cn(
          'relative print:max-h-none print:overflow-visible',
          (long || !wrap || maxLines !== undefined) && 'overflow-auto [overflow-anchor:none]',
          // Half a line more, so that people see that it goes on.
          (long || maxLines !== undefined) && 'max-h-[min(calc((var(--max-lines,20)+0.5)*2rem),80svh)]',
        )}
        {...focusable}
      >
        {/* Code reads from left to right in every language. */}
        <ol
          ref={list}
          id={listId}
          // biome-ignore lint/a11y/noRedundantRoles: Safari forgets that a list without bullets is one
          role="list"
          dir="ltr"
          data-slot="code-editor-view-lines"
          className={cn('flex list-none flex-col font-mono text-mono print:pb-0!', !wrap && 'w-max min-w-full')}
        >
          {rows.map((index) => (
            <Line
              key={index}
              index={index}
              number={first + index}
              line={lines[index] ?? ''}
              most={opened.get(index) ?? LINE_START}
              mark={marks.has(first + index) ? mark : undefined}
              current={current === index}
              wrap={wrap}
              gutter={gutter}
              total={long ? lines.length : undefined}
              onMore={onMore}
            />
          ))}
        </ol>
      </div>
      {total > lines.length && (
        <p className="border-t border-border px-5 py-3 font-body text-label print:hidden">{t('security.code.tooLong', { shown: lines.length, total })}</p>
      )}
      {total > rows.length && (
        <p className="hidden border-t border-border px-5 py-3 font-body text-label print:block">{t('security.code.printed', { shown: rows.length, total })}</p>
      )}
      {exact !== undefined && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-5 py-3 print:hidden">
          <Button variant="secondary" onClick={() => copy(exact).then(setNote)}>
            <Copy aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
            {t('security.code.copy')}
          </Button>
          <p className="min-w-0 font-body text-label">{t('security.code.copyHolds')}</p>
        </div>
      )}
      <div role="status" className="font-body text-label print:hidden">
        {note && (
          <p className="border-t border-border px-5 py-3">
            {t(note === 'copied' ? 'security.code.copied' : note === 'partly' ? 'security.code.copiedPartly' : 'security.code.copyFailed')}
          </p>
        )}
      </div>
    </>
  )
}

/** Data from an API can break every promise of the types. */
const toText = (value: unknown): string => (typeof value === 'string' ? value : String(value ?? ''))

/**
 * Raw email headers, source code or a log file with line numbers, to read and not to edit. It marks
 * the lines that prove a finding. Every line stays text, and hidden characters become visible.
 * @renders `<section>` with an `<ol>`
 */
export function CodeEditorView(props: CodeEditorViewProps): ReactElement {
  const {
    text,
    lines,
    title,
    level = 2,
    markedLines,
    markLabel,
    wrap = true,
    firstLine = 1,
    maxLines,
    scrollToLine,
    copyable = false,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as CodeEditorViewProps & Pick<ComponentProps<'section'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  const id = useId()
  const split = useMemo(() => (Array.isArray(lines) ? Array.from(lines, toText) : splitLines(toText(text))), [lines, text])
  // An app may write the list anew each time it renders. Only another text starts afresh.
  const [kept, setKept] = useState({ lines: split, version: 0 })
  if (kept.lines !== split && !shallowEqual(kept.lines, split)) setKept({ lines: split, version: kept.version + 1 })
  const all = kept.lines
  const shown = useMemo(() => (all.length > MOST_LINES ? all.slice(0, MOST_LINES) : all), [all])
  const first = Number.isSafeInteger(firstLine) ? firstLine : 1

  if (process.env.NODE_ENV !== 'production') {
    const outside = markedLines?.filter((number) => !(number - first in all))
    if (outside?.length) {
      // Never the text itself: it does not belong in a log.
      console.warn(`CodeEditorView: no line has the number ${outside.join(', ')}, so nothing is marked there (docs/components/code-editor-view.md).`)
    }
  }
  return (
    <section
      data-slot="code-editor-view"
      aria-labelledby={id}
      className={cn('flex min-w-0 flex-col rounded-xl bg-card [--behind:var(--card)] text-card-foreground ring-1 ring-border', className)}
      {...rest}
    >
      <Heading level={level} size="lead" id={id} className="border-b border-border px-5 py-4">
        {title}
      </Heading>
      <Lines
        key={kept.version}
        lines={shown}
        exact={copyable ? (Array.isArray(lines) ? all.join('\n') : toText(text)) : undefined}
        total={all.length}
        first={first}
        wrap={wrap}
        titleId={id}
        markedLines={markedLines}
        markLabel={markLabel}
        maxLines={maxLines}
        scrollToLine={scrollToLine}
      />
    </section>
  )
}
