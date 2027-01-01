import { type ComponentProps, type FocusEvent, type ReactElement, type ReactNode, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { Field, FieldError, FieldLabel } from '../components/field.tsx'
import { Heading, type HeadingLevel } from '../components/heading.tsx'
import { Input } from '../components/input.tsx'
import { Spinner } from '../components/spinner.tsx'
import { cn } from '../lib/cn.ts'
import { isComposing } from '../lib/composing.ts'
import { commaOf, localeOf } from '../lib/locale.ts'
import { type HexViewRange, isInFile, sameRanges } from './hex-bytes.ts'
import { bytesOf, failed, goTo, isBytes, lengthOf, openAt, parseOffset, type Reading, received, turned } from './hex-pages.ts'
import { HexTable } from './hex-table.tsx'
import { UntrustedText } from './untrusted-text.tsx'

/*
 * shadcn has no such view. Closed on purpose (spec 6.2): bytes, not children. It names no file type
 * and warns of nothing, because the backend judges (ADR 0026). The plan is docs/specs/0004-hex-view.md.
 */

/** Where `HexView` gets the bytes of a file, one page at a time. `fromUrl` and `fromBlob` make one. */
export interface ByteSource {
  /** How many bytes the file has. Leave it out if you don't know: then the file ends with the first answer that is not full. */
  size?: number | undefined
  /**
   * Gives `length` bytes from `offset` on. More than that is refused, and with a known `size` less as well. Reject the
   * promise if it fails: people then read that it did, and can try again. Pass `signal` on, so that the request is
   * cancelled when people go on.
   */
  read: (offset: number, length: number, signal: AbortSignal) => Promise<Uint8Array>
}

interface Common {
  /** The name of the file, which is the title. It comes from an email, so hidden characters in it become visible. */
  fileName: string
  /**
   * The place of the title in the outline of the page. It looks the same at every level.
   * @default 2
   */
  level?: HeadingLevel | undefined
  /**
   * An offset to show, such as the one your backend found something at. The view goes there each time the number
   * changes, and chooses nothing. If the file has no such offset, nothing happens.
   */
  scrollToOffset?: number | undefined
  /**
   * The bytes to mark, as numbers and as text, such as the signature of the file. Each range has an `offset`, a `length`
   * and a `label` in your own words, which stands above the table. Your backend decides which. To go there, set
   * `scrollToOffset`.
   */
  markedRanges?: readonly HexViewRange[] | undefined
  /**
   * How many bytes a page has: a multiple of 16, from 16 to 1,024.
   * @default 256
   */
  pageSize?: number | undefined
}

/** Every prop of `<section>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type HexViewProps = Omit<ComponentProps<'section'>, 'title' | 'children' | 'dangerouslySetInnerHTML' | 'dir'> &
  Common &
  (
    | {
        /** All bytes of the file, if your app has them already. Give this or `source`. */
        bytes: Uint8Array
        source?: undefined
      }
    | {
        /** Gets the bytes page by page, for a file of any size. Keep the same object between renders: another one is another file. Give this or `bytes`. */
        source: ByteSource
        bytes?: undefined
      }
  )

const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

/** A size as people know it from their files, such as "2.4 MB". */
function formatSize(size: number, language: string): string {
  let step = Math.min(Math.floor(Math.log10(Math.max(size, 1)) / 3), UNITS.length)
  // 999,950 bytes round to 1,000.0 kB, which people know as 1 MB.
  if (step > 0 && step < UNITS.length && Math.round(size / 1000 ** step / 0.1) >= 10_000) step += 1
  const unit = UNITS[step - 1]
  const options = unit ? ({ unit, unitDisplay: 'short', maximumFractionDigits: 1 } as const) : ({ unit: 'byte', unitDisplay: 'long' } as const)
  return new Intl.NumberFormat(language, { style: 'unit', ...options }).format(size / 1000 ** step)
}

const sameBytes = (one: Uint8Array, other: Uint8Array): boolean => one.length === other.length && one.every((value, index) => value === other[index])

/** What cannot be shown, and would mislead if it were. The types promise it, but an API may send anything. */
function check(bytes: unknown, source: ByteSource | undefined, pageSize: number): void {
  if ((bytes === undefined) === (source === undefined)) throw new TypeError('HexView: give it `bytes` or `source` (docs/components/hex-view.md).')
  if (!source && !isBytes(bytes)) throw new TypeError('HexView: `bytes` has to be a Uint8Array (docs/components/hex-view.md).')
  if (source?.size !== undefined && !(Number.isSafeInteger(source.size) && source.size >= 0))
    throw new TypeError('HexView: `source.size` has to be a whole number (docs/components/hex-view.md).')
  if (!(pageSize >= 16 && pageSize <= 1024 && pageSize % 16 === 0)) throw new RangeError('HexView: `pageSize` has to be a multiple of 16, from 16 to 1024.')
}

interface PagesProps {
  /** Fewer than 16 bytes fit beside each other. The field then stands above the two buttons. */
  narrow: boolean
  /** Whether there is a page before and after. */
  previous: boolean
  next: boolean
  /** Whether the offset people asked for is not in the file. */
  missing: boolean
  onTurn: (step: 1 | -1) => void
  onGo: (offset: number | undefined) => void
  /** People change what they wrote. */
  onEdit: () => void
}

/** The way to the other pages. */
function Pages({ narrow, previous, next, missing, onTurn, onGo, onEdit }: PagesProps): ReactElement {
  const { t } = useTranslation('ui')
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const last = useRef<HTMLElement>(undefined)
  // Another order moves elements in the page, and one that moves loses the focus.
  useLayoutEffect(() => {
    if (narrow !== undefined && last.current && document.activeElement === document.body) last.current.focus({ preventScroll: true })
  }, [narrow])
  useLayoutEffect(() => {
    const active = document.activeElement
    if (missing && (active === document.body || root.current?.contains(active))) input.current?.focus()
  }, [missing])

  const go = (): void => {
    onGo(parseOffset(input.current?.value ?? ''))
    // Also if it was wrong before, and nothing changes.
    if (missing) input.current?.focus()
  }
  const presence = {
    onFocus: (event: FocusEvent<HTMLElement>): void => {
      last.current = event.currentTarget
    },
    onBlur: (): void => {
      last.current = undefined
    },
  }
  // Off, but still in the Tab order: otherwise the last page would take the focus away.
  const step = (to: 1 | -1, on: boolean): ReactElement => (
    <Button
      key={to}
      variant="secondary"
      disabled={!on}
      focusableWhenDisabled
      aria-label={t(to < 0 ? 'pagination.previousPage' : 'pagination.nextPage')}
      onClick={() => onTurn(to)}
      {...presence}
    >
      {t(to < 0 ? 'pagination.previous' : 'pagination.next')}
    </Button>
  )
  const field = (
    <Field key="field" invalid={missing} className={cn(narrow && 'w-full')}>
      <div className="flex flex-wrap items-center gap-2">
        <FieldLabel className={cn(narrow && 'w-full')}>{t('security.hex.goTo')}</FieldLabel>
        {/* No form: the view may stand in one, and that must not be sent. */}
        <Input
          ref={input}
          autoComplete="off"
          spellCheck={false}
          placeholder="0x0"
          className={cn('font-mono', narrow ? 'flex-1' : 'w-44')}
          onChange={onEdit}
          {...presence}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || isComposing(event)) return
            event.preventDefault()
            go()
          }}
        />
        <Button variant="secondary" onClick={go} {...presence}>
          {t('security.hex.go')}
        </Button>
      </div>
      <FieldError>{t('security.hex.missing')}</FieldError>
    </Field>
  )
  const [before, after] = [step(-1, previous), step(1, next)]
  return (
    <div
      ref={root}
      data-slot="hex-view-pages"
      className={cn('flex flex-wrap items-start justify-between gap-3 border-t border-border print:hidden', narrow ? 'px-3 py-4' : 'px-5 py-4')}
    >
      {narrow ? [field, before, after] : [before, field, after]}
    </div>
  )
}

/**
 * The bytes of a file as numbers and as text, to look at an attachment without downloading or opening
 * it. It asks for one page at a time. People can choose bytes and copy their numbers.
 * @renders `<section>` with a `<table>`
 */
export function HexView(props: HexViewProps): ReactElement {
  const {
    bytes,
    source,
    fileName,
    level = 2,
    scrollToOffset,
    markedRanges,
    pageSize = 256,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as HexViewProps & Pick<ComponentProps<'section'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  check(bytes, source, pageSize)
  const { t, i18n } = useTranslation('ui')
  const id = useId()

  const file = { bytes, source, fileName, pageSize, scrollToOffset }
  const [kept, setKept] = useState(() => ({ ...file, reading: openAt(scrollToOffset, source ? source.size : bytes?.length, pageSize) }))
  let { reading } = kept
  if (Object.entries(file).some(([name, value]) => !Object.is(kept[name as keyof typeof file], value))) {
    // An app may read the file anew each time it renders. Only other bytes start afresh.
    const { start } = reading.place
    const part = (all: Uint8Array): Uint8Array => all.subarray(start, start + pageSize)
    const same =
      kept.fileName === fileName &&
      kept.pageSize === pageSize &&
      kept.source === source &&
      (kept.bytes === bytes || (kept.bytes && bytes && kept.bytes.length === bytes.length && sameBytes(part(kept.bytes), part(bytes))))
    if (!same) reading = openAt(scrollToOffset, source ? source.size : bytes?.length, pageSize)
    else if (kept.scrollToOffset !== scrollToOffset) reading = goTo(reading, scrollToOffset, pageSize, 'scroll')
    setKept({ ...file, reading })
  }
  const change = (next: (now: Reading) => Reading): void => setKept((now) => ({ ...now, reading: next(now.reading) }))

  const { place, size, limit, problem, missing, paged, moved } = reading
  // An app may write the list anew each time it renders. Only other ranges draw rows again.
  const [ranges, setRanges] = useState(markedRanges)
  if (!sameRanges(ranges, markedRanges)) setRanges(markedRanges)
  const warned = useRef<string>(undefined)
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return
    const outside = (ranges ?? []).filter((range) => !isInFile(range, size)).map(({ offset, length }) => `${offset} (length ${length})`)
    const warning = outside.join(', ')
    if (warning && warning !== warned.current)
      console.warn(`HexView: nothing is marked at offset ${warning}, because the file has no such bytes (docs/components/hex-view.md).`)
    warned.current = warning
  }, [ranges, size])
  const { start } = place
  const own = useMemo(() => bytes?.slice(start, start + pageSize), [bytes, start, pageSize])
  // The bytes of another file never show, not even if the app gives the same page again.
  const shown = own ?? bytesOf(reading)
  const length = shown?.length ?? lengthOf(reading, pageSize)
  const wanted = !shown && !problem && length > 0

  useEffect(() => {
    if (!source || !wanted) return
    const request = new AbortController()
    const answer = (next: (now: Reading) => Reading): void => {
      // A late answer belongs to a page or a file that nobody looks at any more.
      if (!request.signal.aborted) setKept((now) => (now.source === source ? { ...now, reading: next(now.reading) } : now))
    }
    // Inside a promise, so that a source that throws at once fails like any other. The error is not
    // logged: it can name the address of the file.
    new Promise<Uint8Array>((resolve) => resolve(source.read(start, length, request.signal))).then(
      (given) => answer((now) => received(now, start, given, pageSize)),
      () => answer((now) => failed(now, start, 'failed')),
    )
    return () => request.abort()
  }, [source, wanted, start, length, pageSize])

  const amount = size === undefined ? undefined : formatSize(size, localeOf(i18n.language))
  const range = shown && shown.length !== size && t('security.hex.shown', { first: start, last: start + shown.length - 1 })
  const news = missing ? t('security.hex.missing') : problem ? t(`security.hex.${problem}`) : moved && range ? range : ''
  const turn = (step: 1 | -1, at?: number): boolean => {
    const next = turned(reading, step, pageSize, at)
    if (next === reading) return false
    change((now) => turned(now, step, pageSize, at))
    return true
  }
  const pages = (narrow: boolean): ReactNode => (
    <Pages
      narrow={narrow}
      previous={start > 0}
      next={start + pageSize < limit}
      missing={missing}
      onTurn={turn}
      onGo={(offset) => change((now) => goTo(now, offset, pageSize))}
      onEdit={() => missing && change((now) => ({ ...now, missing: false }))}
    />
  )
  return (
    <section data-slot="hex-view" aria-labelledby={id} className={cn('flex min-w-0 flex-col gap-3', className)} {...rest}>
      <HexTable
        bytes={shown}
        length={length}
        place={place}
        size={size}
        ranges={ranges}
        problem={problem}
        onRetry={() => change((now) => ({ ...now, problem: undefined }))}
        onTurn={turn}
        news={news}
        labelledBy={id}
        footer={paged ? pages : undefined}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-4">
          <Heading level={level} size="lead" id={id} className="min-w-0">
            <UntrustedText text={fileName} />
          </Heading>
          <p data-slot="hex-view-size" className="font-body text-label text-muted-foreground first-letter:uppercase">
            {[amount, range].filter(Boolean).join(commaOf(localeOf(i18n.language)))} {wanted && <Spinner className="align-middle" />}
          </p>
        </div>
      </HexTable>
    </section>
  )
}
