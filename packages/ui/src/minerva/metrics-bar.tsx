import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { round } from '../lib/chart.ts'
import { cn } from '../lib/cn.ts'
import { localeOf } from '../lib/locale.ts'
import { type Box, inOrder, labelBox, type MetricsScale, nameBoxes, placer, type Spot, stepsOf, widthOf } from '../lib/metrics.ts'

/*
 * Places are percentages in SVG attributes, because our CSP blocks the `style` attribute (ADR 0047). Each
 * row of the drawing is its own `<svg>` in normal flow, so heights are rem and grow with the text.
 * Words stand in a `foreignObject`, because SVG text cannot be cut with "…".
 *
 * How many names fit depends on the width, which only CSS knows: not the server, and not a page that is
 * about to print. So the words are laid out for a few widths, and a container query shows one of them.
 * Each layout is made for its narrowest width, and names only move further apart in a wider one.
 */

/** Something people can picture, to compare the value with. */
export interface Landmark {
  /** The name in the list, such as "A large country". Your own words, never text from an email. */
  name: string
  /** One short word for the scale, such as "Country". Left out, the scale uses `name`. */
  shortName?: string | undefined
  /** Its figure. A landmark that is no number stays in the list, at the end, with "no value". */
  value: number
}

/** What all three forms need. */
export interface MetricsData {
  /** The figure to place. What is no number is shown as "no value". */
  value: number
  /** Names the value in one or two words, such as "You". */
  label: string
  /** What to compare with, in any order. Five are easy to read, and more than eight are too many for a scale. */
  landmarks: readonly Landmark[]
  /** How the figures read. The options of `Intl.NumberFormat`, such as a unit. */
  format?: Intl.NumberFormatOptions | undefined
}

/** How the scale runs. */
export interface MetricsScaleOptions {
  /**
   * `linear` starts at zero, or at the lowest figure below it. `log` is for figures from thousands to billions on one
   * line: each step is ten times the one before. Gaps in the line show the steps, and a sentence says so. It throws an error for zero and less.
   * @default 'linear'
   */
  scale?: MetricsScale | undefined
}

/** Words that only the list has room for. */
export interface MetricsRowOptions {
  /** Longer words for the row of the value, such as "You stand out among". Left out, it is `label`. */
  rowLabel?: string | undefined
}

type BoxProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'>

/** Every prop of `<div>`, except `children`, and these. */
export type MetricsBarProps = BoxProps & MetricsData & MetricsScaleOptions

/** Every prop of `<ol>`, except `children`, and these. */
export type MetricsListProps = Omit<ComponentProps<'ol'>, 'children' | 'dangerouslySetInnerHTML'> & MetricsData & MetricsRowOptions

/** Every prop of `<div>`, except `children`, and these. */
export type MetricsComparisonProps = BoxProps & MetricsData & MetricsScaleOptions & MetricsRowOptions

/** Writes a figure in the language of the page, or says that there is none. */
function useWrite(format: Intl.NumberFormatOptions | undefined): (value: number | null) => string {
  const { t, i18n } = useTranslation('ui')
  return (value) => {
    if (value === null) return t('metricsBar.noValue')
    // 1.7e308 has 309 digits.
    const options = Math.abs(value) >= 1e15 ? { ...format, notation: 'scientific' as const } : format
    return new Intl.NumberFormat(localeOf(i18n.language), options).format(value)
  }
}

/** The widths the words are laid out for, in rem: from this one up to the next. */
const layouts = [
  { width: 18, className: '@md/metrics:hidden' },
  { width: 28, className: 'hidden @md/metrics:block @2xl/metrics:hidden' },
  { width: 42, className: 'hidden @2xl/metrics:block @5xl/metrics:hidden' },
  { width: 64, className: 'hidden @5xl/metrics:block' },
]

const ink = 'stroke-foreground forced-colors:stroke-[CanvasText]'
const sides = { start: 'justify-start', center: 'justify-center', end: 'justify-end', stretch: '' }

/** An upright line at a place. */
function Mark({ place, name, end = '100%' }: { place: number; name: string; end?: string }): ReactElement {
  return <line data-slot={name} x1={`${place}%`} x2={`${place}%`} y1="0" y2={end} strokeWidth="2" className={ink} />
}

/** Words in their box. */
function Words({ box, children }: { box: Box; children: ReactNode }): ReactElement {
  return (
    <foreignObject x={`${box.start}%`} y="0" width={`${box.width}%`} height="100%" className="overflow-visible">
      <div className={cn('flex h-full min-w-0', sides[box.align])}>{children}</div>
    </foreignObject>
  )
}

function Row({ className, children }: { className: string; children: ReactNode }): ReactElement {
  return (
    <svg aria-hidden="true" width="100%" className={cn('block overflow-visible', className)}>
      {children}
    </svg>
  )
}

/** The label of the value, above the line. */
function ValueLabel({ place, spot, figure, width }: { place: number; spot: Spot; figure: string; width: number }): ReactElement {
  const { t } = useTranslation('ui')
  const name = t('metricsBar.named', { name: spot.short })
  // Every letter of the monospaced face is 0.6 wide, and the padding is 1.5rem.
  const needed = [...`${name} ${figure}`].length * 0.6 * 0.875 + 1.5
  const box = labelBox(place, (needed / width) * 100)
  return (
    <Row className="h-8">
      <Words box={box}>
        <span
          data-slot="metrics-bar-label"
          className={cn(
            'flex h-full max-w-full min-w-0 items-center gap-[1ch] bg-primary px-3 font-mono text-mono whitespace-nowrap text-primary-foreground ring-1 ring-primary ring-inset',
            box.align === 'stretch' && 'w-full',
          )}
        >
          <span className="truncate">{name}</span>
          <span className="shrink-0">{figure}</span>
        </span>
      </Words>
    </Row>
  )
}

/** The marks of the landmarks with their names, on one or two lines. A mark without a name is shorter. */
function Names({ spots, width }: { spots: readonly (Spot & { place: number })[]; width: number }): ReactElement {
  // The type size is 0.875rem, and between two names there is at least 0.5rem.
  const boxes = nameBoxes(spots.map(({ place, short }) => ({ place, width: ((widthOf(short) * 0.875 + 0.5) / width) * 100 })))
  const lines = boxes.some((box) => box?.line === 2) ? ([1, 2] as const) : ([1] as const)
  return (
    <>
      <Row className="h-3">
        {spots.map(({ key, place }, index) => (
          <Mark key={key} place={place} name="metrics-bar-landmark" end={boxes[index] ? '100%' : '50%'} />
        ))}
      </Row>
      {lines.map((line) => (
        <Row key={line} className="mt-1 h-5">
          {spots.map(({ key, place, short }, index) => {
            const box = boxes[index]
            if (!box) return null
            if (box.line === line) {
              return (
                <Words key={key} box={box}>
                  <span data-slot="metrics-bar-name" className="truncate font-body text-label leading-5 text-foreground">
                    {short}
                  </span>
                </Words>
              )
            }
            // It passes the first line, so that the name below still belongs to its mark.
            return box.line === 2 && box.led ? (
              <svg key={key} aria-hidden="true" y="-4" height="28" className="overflow-visible">
                <Mark place={place} name="metrics-bar-leader" />
              </svg>
            ) : null
          })}
        </Row>
      ))}
    </>
  )
}

/** The scale as a picture. Whoever uses it says the same in words. */
function Drawing({ value, label, landmarks, format, scale = 'linear' }: MetricsData & MetricsScaleOptions): ReactElement {
  const { t } = useTranslation('ui')
  const write = useWrite(format)
  const spots = inOrder({ value, label, landmarks })
  const placeOf = placer(spots, scale)
  const placed = spots.flatMap((spot) => {
    const place = placeOf(spot.value)
    return place === null ? [] : [{ ...spot, place }]
  })
  const own = placed.find((spot) => spot.own)
  const others = placed.filter((spot) => !spot.own)
  // From zero, as a bar in a chart. A log scale has no zero, so there it is the start.
  const zero = placeOf(0) ?? 0
  return (
    <div data-slot="metrics-bar-drawing" className="@container/metrics w-full min-w-0">
      {/* A scale runs from left to right in every language, like the charts. */}
      <div aria-hidden="true" dir="ltr">
        {own && (
          <>
            {layouts.map(({ width, className }) => (
              <div key={width} className={className}>
                <ValueLabel place={own.place} spot={own} figure={write(own.value)} width={width} />
              </div>
            ))}
            <Row className="h-6">
              <Mark place={own.place} name="metrics-bar-value" />
            </Row>
          </>
        )}
        <div data-slot="metrics-bar-track" className="h-2 bg-toggle-track forced-colors:border forced-colors:border-[CanvasText]">
          <Row className="h-full">
            {own && (
              <rect
                data-slot="metrics-bar-fill"
                x={`${Math.min(zero, own.place)}%`}
                width={`${round(Math.abs(own.place - zero))}%`}
                height="100%"
                className="fill-foreground forced-colors:fill-[CanvasText]"
              />
            )}
            {/* Gaps in the line, which show on its filled part and on the rest. */}
            {scale === 'log' &&
              stepsOf(spots).map((place) => (
                <line
                  key={place}
                  data-slot="metrics-bar-step"
                  x1={`${place}%`}
                  x2={`${place}%`}
                  y1="0"
                  y2="100%"
                  strokeWidth="2"
                  className="stroke-background forced-colors:stroke-[Canvas]"
                />
              ))}
          </Row>
        </div>
        {others.length > 0 &&
          layouts.map(({ width, className }) => (
            <div key={width} className={className}>
              <Names spots={others} width={width} />
            </div>
          ))}
      </div>
      {scale === 'log' && (
        <p data-slot="metrics-bar-note" className="mt-4 font-body text-label font-normal text-muted-foreground">
          {t('metricsBar.log')}
        </p>
      )}
    </div>
  )
}

/**
 * Places one value on a line between things people can picture. Screen readers hear the same as a list. Names
 * without room are left out, so prefer `MetricsComparison`, which also shows the list.
 * @renders `<div>` with `<svg>`s and a hidden `<ol>`
 */
export function MetricsBar({ value, label, landmarks, format, scale, className, ...rest }: MetricsBarProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const { t } = useTranslation('ui')
  const write = useWrite(format)
  return (
    <div data-slot="metrics-bar" className={cn('relative w-full min-w-0 break-inside-avoid', className)} {...props}>
      <ol className="sr-only" aria-label={t('metricsBar.order')}>
        {inOrder({ value, label, landmarks }).map((spot) => (
          <li key={spot.key}>
            {t('metricsBar.named', { name: spot.name })} {write(spot.value)}
          </li>
        ))}
      </ol>
      <Drawing value={value} label={label} landmarks={landmarks} format={format} scale={scale} />
    </div>
  )
}

/**
 * All landmarks from small to large, with the value as the reversed row at its place.
 * @renders `<ol>`
 */
export function MetricsList({ value, label, rowLabel = label, landmarks, format, className, ...rest }: MetricsListProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'ol'>
  const { t } = useTranslation('ui')
  const write = useWrite(format)
  return (
    <ol
      data-slot="metrics-list"
      aria-label={t('metricsBar.order')}
      className={cn('flex w-full min-w-0 list-none flex-col border-t border-border font-body font-normal text-foreground', className)}
      {...props}
    >
      {inOrder({ value, label: rowLabel, landmarks }).map((spot) => (
        <li
          key={spot.key}
          data-slot="metrics-list-row"
          data-own={spot.own || undefined}
          className={cn(
            'flex break-inside-avoid flex-wrap items-baseline justify-between gap-x-4 border-b border-border px-3 py-2.5 hyphens-auto wrap-anywhere [hyphenate-limit-chars:12_5_4]',
            spot.own && 'bg-primary font-bold text-primary-foreground ring-2 ring-primary ring-inset',
          )}
        >
          <span className="min-w-0">{spot.name}</span>
          <span className="ml-auto min-w-0 text-right font-mono text-mono font-normal">{write(spot.value)}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * The scale and the list from the same data. Where it is narrow, such as on a phone, only the list shows. Screen
 * readers always hear the list alone.
 * @renders `<div>` with the scale and an `<ol>`
 */
export function MetricsComparison({ value, label, rowLabel, landmarks, format, scale, className, ...rest }: MetricsComparisonProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  return (
    <div data-slot="metrics-comparison" className={cn('@container/comparison w-full min-w-0', className)} {...props}>
      <div aria-hidden="true" data-slot="metrics-comparison-scale" className="hidden break-inside-avoid pb-8 @md/comparison:block">
        <Drawing value={value} label={label} landmarks={landmarks} format={format} scale={scale} />
      </div>
      <MetricsList value={value} label={label} rowLabel={rowLabel} landmarks={landmarks} format={format} />
    </div>
  )
}
