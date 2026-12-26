import { type ComponentProps, type ReactElement, useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Heading, type HeadingLevel } from '../components/heading.tsx'
import { cn } from '../lib/cn.ts'
import { BYTES_SHOWN } from './hex-bytes.ts'
import { FRAME, HexTable } from './hex-table.tsx'
import { UntrustedText } from './untrusted-text.tsx'

/*
 * shadcn has no such view. Closed on purpose (spec 6.2): bytes, not children. It names no file type
 * and warns of nothing, because the backend judges (ADR 0026). The plan is docs/specs/0004-hex-view.md.
 */

/** Every prop of `<section>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type HexViewProps = Omit<ComponentProps<'section'>, 'title' | 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The bytes of the file. The first 256 are shown, and the size beside the name says so if there are more. */
  bytes: Uint8Array
  /** The name of the file, which is the title. It comes from an email, so hidden characters in it become visible. */
  fileName: string
  /**
   * The place of the title in the outline of the page. It looks the same at every level.
   * @default 2
   */
  level?: HeadingLevel | undefined
}

const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

/** A size as people know it from their files, such as "2.4 MB". */
function formatSize(size: number, language: string): string {
  const step = Math.min(Math.floor(Math.log10(Math.max(size, 1)) / 3), UNITS.length)
  const unit = UNITS[step - 1]
  const options = unit ? ({ unit, unitDisplay: 'short', maximumFractionDigits: 1 } as const) : ({ unit: 'byte', unitDisplay: 'long' } as const)
  return new Intl.NumberFormat(language, { style: 'unit', ...options }).format(size / 1000 ** step)
}

const sameBytes = (one: Uint8Array, other: Uint8Array): boolean => one.length === other.length && one.every((value, index) => value === other[index])
/** Also true for an array from another window, and never for a text or a list from an API. */
const isBytes = (value: unknown): boolean => Object.prototype.toString.call(value) === '[object Uint8Array]'

/**
 * The bytes of a file as numbers and as text, to look at an attachment without downloading or opening
 * it. People can choose bytes and copy their numbers.
 * @renders `<section>` with a `<table>`
 */
export function HexView(props: HexViewProps): ReactElement {
  const {
    bytes,
    fileName,
    level = 2,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as HexViewProps & Pick<ComponentProps<'section'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  // The types promise it, but an API may send a text. Shown as an empty file, it would mislead.
  if (!isBytes(bytes)) throw new TypeError('HexView: `bytes` has to be a Uint8Array (docs/components/hex-view.md).')
  const { t, i18n } = useTranslation('ui')
  const id = useId()
  const size = bytes.length
  // A copy, so that a large file can be freed.
  const first = useMemo(() => bytes.slice(0, BYTES_SHOWN), [bytes])
  // An app may read the file anew each time it renders. Only other bytes start afresh.
  const [kept, setKept] = useState({ bytes: first, size })
  if (kept.bytes !== first && !(kept.size === size && sameBytes(kept.bytes, first))) setKept({ bytes: first, size })

  const amount = formatSize(size, i18n.language)
  const head = (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-4">
      <Heading level={level} size="lead" id={id} className="min-w-0">
        <UntrustedText text={fileName} />
      </Heading>
      <p data-slot="hex-view-size" className="font-body text-label text-muted-foreground">
        {size > first.length ? t('security.hex.shown', { size: amount, first: 0, last: first.length - 1 }) : amount}
      </p>
    </div>
  )
  return (
    <section data-slot="hex-view" aria-labelledby={id} className={cn('flex min-w-0 flex-col gap-3', className)} {...rest}>
      {size === 0 ? (
        <div className={FRAME}>
          {head}
          <p className="px-5 py-4 font-body text-label">{t('security.hex.empty')}</p>
        </div>
      ) : (
        <HexTable bytes={kept.bytes} start={0} size={size} labelledBy={id}>
          {head}
        </HexTable>
      )}
    </section>
  )
}
