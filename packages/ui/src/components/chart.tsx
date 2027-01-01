import { ChartColumn, Users } from 'lucide-react'
import { type ComponentProps, createContext, type PointerEvent, type ReactElement, type ReactNode, use, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type AxisLabel,
  across,
  axisLabels,
  finite,
  type Look,
  type LookState,
  looksOf,
  MAX_DATASETS,
  pointName as nameOf,
  namePlaces,
  PLOT,
  type PointName,
  plainName,
  round,
  type Scale,
  scaleOf,
  spread,
  ticksOf,
} from '../lib/chart.ts'
import { cn } from '../lib/cn.ts'
import { localeOf } from '../lib/locale.ts'
import { UntrustedText } from '../security/untrusted-text.tsx'
import { Alert, AlertAction, AlertDescription, AlertTitle } from './alert.tsx'
import { Button } from './button.tsx'
import { Collapsible, CollapsibleArrow, CollapsibleContent, CollapsibleTrigger } from './collapsible.tsx'
import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from './empty-state.tsx'
import { Heading } from './heading.tsx'
import { Skeleton } from './skeleton.tsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table.tsx'
import { Text } from './text.tsx'

/*
 * shadcn's Chart wraps Recharts. This one is our own SVG (ADR 0047): a chart package sets inline styles,
 * which our CSP blocks, and draws pictures that say nothing to a screen reader.
 * - Places across the drawing are percentages, so it follows its box while text keeps its size. The height
 *   is fixed, so places from top to bottom are pixels and names can be kept apart.
 * - Names stand in a `foreignObject`, because SVG text cannot be cut with "…".
 * - Browsers leave the colours of a drawing alone in a contrast theme, so each colour names its system colour.
 */

/** The parts of a figure that a chart inside it needs. */
const FigureContext = createContext<string | undefined>(undefined)

/** The headline names the control and the table of a chart, so there is no chart without one. */
function useHeadline(chart: string): string {
  const id = use(FigureContext)
  if (id === undefined) throw new Error(`${chart} belongs inside a ChartFigure, which says what the chart shows.`)
  return id
}

/** Whether there is a chart to show, and if not, why. */
export type ChartStatus = 'ready' | 'loading' | 'empty' | 'private' | 'failed'

/** Every prop of `<figure>`, except `title`, and these. */
export type ChartFigureProps = Omit<ComponentProps<'figure'>, 'title'> & {
  /** The message as a sentence, such as "Twice as many people report as a year ago". While it loads, the topic. */
  title: string
  /** One line on what is counted, for whom and when. */
  subtitle: string
  /**
   * The level of the headline in the outline of the page.
   * @default 2
   */
  level?: 2 | 3 | 4 | undefined
  /**
   * `loading`, `empty` for no figures yet, `private` for a group so small that a figure could point to one person, and
   * `failed`. Each shows a sentence in place of the children. For `private`, your server must leave the figures out.
   * @default 'ready'
   */
  status?: ChartStatus | undefined
  /** Your own sentence for `empty`, `private` or `failed`, such as what happens next. */
  reason?: string | undefined
  /** Loads the figures again. With `failed` it shows the button "Try again". */
  onRetry?: (() => void) | undefined
  /** A `LineChart`, a `BarChart`, `SmallMultiples`, or your own list or table with a `Bar` in it. */
  children?: ReactNode
}

/**
 * The frame of every chart: the message, what is counted, then the drawing.
 * @renders `<figure>` with a heading
 */
export function ChartFigure({ title, subtitle, level = 2, status = 'ready', reason, onRetry, className, children, ...props }: ChartFigureProps): ReactElement {
  const id = useId()
  return (
    <figure
      data-slot="chart-figure"
      data-status={status}
      aria-labelledby={id}
      aria-busy={status === 'loading' || undefined}
      className={cn('flex min-w-0 flex-col gap-5 text-foreground', className)}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <Heading level={level} size="title" id={id}>
          {title}
        </Heading>
        <Text size="label" className="text-muted-foreground">
          {subtitle}
        </Text>
      </div>
      <FigureContext value={id}>{status === 'ready' ? children : <NoChart status={status} reason={reason} onRetry={onRetry} />}</FigureContext>
    </figure>
  )
}

/** What stands in place of a drawing. */
function NoChart({ status, reason, onRetry }: { status: Exclude<ChartStatus, 'ready'> } & Pick<ChartFigureProps, 'reason' | 'onRetry'>): ReactElement {
  const { t } = useTranslation('ui')
  if (status === 'loading') {
    return (
      <div className="flex flex-col gap-3">
        <Text role="status" size="label">
          {t('chart.loading')}
        </Text>
        <Skeleton className="h-64" />
      </div>
    )
  }
  if (status === 'failed') {
    return (
      <Alert variant="error">
        <AlertTitle>{t('chart.failed.title')}</AlertTitle>
        <AlertDescription>{reason ?? t('chart.failed.reason')}</AlertDescription>
        {onRetry && (
          <AlertAction>
            <Button variant="secondary" onClick={onRetry}>
              {t('chart.failed.retry')}
            </Button>
          </AlertAction>
        )}
      </Alert>
    )
  }
  const Drawing = status === 'private' ? Users : ChartColumn
  return (
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateMedia>
          <Drawing />
        </EmptyStateMedia>
        <EmptyStateTitle>{t(`chart.${status}.title`)}</EmptyStateTitle>
        <EmptyStateDescription>{reason ?? t(`chart.${status}.reason`)}</EmptyStateDescription>
      </EmptyStateHeader>
    </EmptyState>
  )
}

/** A state a dataset can count. It gives the dataset the colour of that state. */
export type ChartState = LookState

/** One row of figures with a name. */
export interface ChartDataset {
  /** What it is called. It may come from outside: hidden characters are made visible. Never name a person. */
  name: string
  /** One figure for each point. `null` is a gap: nobody counted, which is not the same as zero. */
  values: readonly (number | null)[]
  /** Marks another period to compare with, such as last year. It stays grey. */
  earlier?: boolean | undefined
  /** Only if the chart is about states, such as answered and failed. Left out, the colour just tells datasets apart. */
  state?: ChartState | undefined
}

type D = ChartDataset
/** One to six datasets. There are only six colours that can be told apart, so a seventh is a type error. */
export type ChartDatasets = readonly [D] | readonly [D, D] | readonly [D, D, D] | readonly [D, D, D, D] | readonly [D, D, D, D, D] | readonly [D, D, D, D, D, D]

/** What every chart needs to know about its points. */
export interface ChartPoints {
  /**
   * What the figures belong to, in order. A month as `2026-12` or a day as `2026-12-25` is written in the language of the
   * page. Everything else, such as the name of a team, stays as it is.
   */
  points: readonly string[]
  /** What one point is, such as "Month". It heads the first column of the table. */
  pointName: string
  /** How the figures read. The options of `Intl.NumberFormat`, such as a unit or a percentage. */
  format?: Intl.NumberFormatOptions | undefined
  /** Whether the table is open at first. Open it for a report on paper, because closed parts print closed. */
  numbersOpen?: boolean | undefined
}

type BoxProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'>

/** Every prop of `<div>`, except `children`, and these. */
export type LineChartProps = BoxProps &
  ChartPoints & {
    /** One to six rows of figures. If more arrive, the table takes the place of the drawing and says why. */
    datasets: ChartDatasets
    /** A figure to reach, drawn as a dashed line. */
    goal?: number | undefined
    /** Writes one point as your own sentence, such as "December: 36 of 100 people". Left out, the library writes one. */
    sentence?: ((index: number) => string) | undefined
  }

/** Every prop of `<div>`, except `children`, and these. */
export type BarChartProps = BoxProps &
  ChartPoints & {
    /** One to six rows of figures. If more arrive, the table takes the place of the drawing and says why. */
    datasets: ChartDatasets
    /** Writes one point as your own sentence, such as "December: 36 of 100 people". Left out, the library writes one. */
    sentence?: ((index: number) => string) | undefined
  }

/** Every prop of `<div>`, except `children`, and these. */
export type SmallMultiplesProps = BoxProps &
  ChartPoints & {
    /** As many kinds as you like: each has its own drawing and needs no colour. `earlier` and `state` do nothing here. */
    datasets: readonly ChartDataset[]
  }

/** A dataset, ready to draw. */
interface Row {
  readonly key: string
  readonly name: string
  readonly look: Look
  readonly values: readonly (number | null)[]
}

/** Everything a drawing and its table share, so that both show the same values. */
interface Model {
  readonly points: readonly (PointName & { readonly key: string })[]
  readonly rows: readonly Row[]
  /** Whether there is any figure at all. */
  readonly filled: boolean
  /** Writes a figure, or says that there is none. */
  readonly write: (value: number | null | undefined) => string
  /** The same, short enough for a label on a line. */
  readonly writeShort: (value: number) => string
  /** One point as a sentence. */
  readonly say: (at: number, rows?: readonly Row[], goal?: number) => string
}

function useModel({ points, datasets, format }: Pick<ChartPoints, 'points' | 'format'> & { datasets: readonly ChartDataset[] }): Model {
  const { t, i18n } = useTranslation('ui')
  const language = localeOf(i18n.language)
  // More figures than points is a mistake of the server. They are shown under a number, not left out in silence.
  const count = datasets.reduce((most, { values }) => Math.max(most, values.length), points.length)
  const names = Array.from({ length: count }, (_, at) => {
    const point = points[at]
    return { key: `${at}`, ...nameOf(point === undefined ? t('chart.point', { number: at + 1 }) : point, language) }
  })
  const looks = datasets.length <= MAX_DATASETS ? looksOf(datasets) : []
  const rows = datasets.map(({ name, values }, index) => ({
    key: `${index}`,
    name,
    look: looks[index] ?? 'first',
    values: names.map((_, at) => finite(values[at])),
  }))

  const plain = new Intl.NumberFormat(language, format)
  // 1.7e308 has 309 digits.
  const huge = new Intl.NumberFormat(language, { ...format, notation: 'scientific' })
  const compact = new Intl.NumberFormat(language, { notation: 'compact', ...format, unitDisplay: 'short' })
  const short = new Intl.NumberFormat(language, { ...format, unitDisplay: 'short' })
  const writeNumber = (value: number): string => (Math.abs(value) >= 1e15 ? huge : plain).format(value)
  const write = (value: number | null | undefined): string => (value === null || value === undefined ? t('chart.noValue') : writeNumber(value))
  const say: Model['say'] = (at, chosen = rows, goal) => {
    const values = chosen.map(({ name, values }) =>
      chosen.length === 1 ? write(values[at]) : t('chart.value', { name: plainName(name), value: write(values[at]) }),
    )
    const sentence = t('chart.sentence', {
      point: plainName(names[at]?.long),
      values: new Intl.ListFormat(language, { type: 'unit' }).format(values),
    })
    return goal === undefined ? sentence : `${sentence} ${t('chart.goalSentence', { value: write(goal) })}`
  }
  return {
    points: names,
    rows,
    filled: rows.some(({ values }) => values.some((value) => value !== null)),
    write,
    writeShort: (value) => (Math.abs(value) >= 1e15 ? huge : Math.abs(value) >= 1e4 ? compact : short).format(value),
    say,
  }
}

/** The colours of a look. `edge` lies under a colour that is too pale for a thin line. */
interface Paint {
  readonly line: string
  readonly fill: string
  readonly width: number
  readonly shape: string
  readonly edge?: true
}

const ink = 'forced-colors:stroke-[CanvasText]'
const solid = 'forced-colors:fill-[CanvasText]'
const shapes = {
  square: 'M-6,-6H6V6H-6Z',
  circle: 'M-6.5,0a6.5,6.5 0 1 0 13,0a6.5,6.5 0 1 0 -13,0Z',
  triangle: 'M0,-7.5L7.5,6H-7.5Z',
  diamond: 'M0,-8L8,0L0,8L-8,0Z',
  cross: 'M-7,-4L-4,-7L0,-3L4,-7L7,-4L3,0L7,4L4,7L0,3L-4,7L-7,4L-3,0Z',
  dot: 'M-4,0a4,4 0 1 0 8,0a4,4 0 1 0 -8,0Z',
}
const paints: Readonly<Record<Look, Paint>> = {
  first: { line: `stroke-foreground ${ink}`, fill: `fill-foreground ${solid}`, width: 3, shape: shapes.square },
  info: { line: `stroke-info ${ink}`, fill: `fill-info ${solid}`, width: 2, shape: shapes.circle },
  suspicious: { line: `stroke-suspicious ${ink}`, fill: `fill-suspicious ${solid}`, width: 2, shape: shapes.triangle },
  success: { line: `stroke-success ${ink}`, fill: `fill-success ${solid}`, width: 2, shape: shapes.diamond },
  error: { line: `stroke-error ${ink}`, fill: `fill-error ${solid}`, width: 2, shape: shapes.cross },
  // Hollow in a contrast theme, where only its edge tells it from the first.
  warning: {
    line: 'stroke-warning forced-colors:stroke-[Canvas]',
    fill: 'fill-warning forced-colors:fill-[Canvas]',
    width: 2.5,
    shape: shapes.square,
    edge: true,
  },
  earlier: { line: `stroke-muted-foreground ${ink}`, fill: 'fill-muted-foreground forced-colors:fill-[GrayText]', width: 1.5, shape: shapes.dot },
}
const inkLine = `stroke-foreground ${ink}`
const gap = 'stroke-behind forced-colors:stroke-[Canvas]'

/** The mark of a dataset, with a gap around it where it lies on a line. */
function Mark({ look, x, y, size = 1 }: { look: Look; x?: string; y?: number | string; size?: number }): ReactElement {
  const { fill, shape, edge } = paints[look]
  return (
    <svg aria-hidden="true" data-slot="chart-mark" data-look={look} x={x} y={y} className="overflow-visible">
      <path d={shape} transform={`scale(${size})`} strokeWidth={2 / size} className={cn(fill, edge ? inkLine : `${gap} [paint-order:stroke]`)} />
    </svg>
  )
}

/** A mark on a piece of its line, beside a name. */
function Swatch({ look, bar }: { look: Look; bar: boolean }): ReactElement {
  const { line, fill, width, edge } = paints[look]
  return (
    <svg aria-hidden="true" width="24" height="16" className="shrink-0">
      {bar ? (
        <rect x="16" y="1" width="7" height="14" strokeWidth="1" className={cn(fill, edge && inkLine)} />
      ) : (
        <>
          {edge && <line x1="0" x2="24" y1="8" y2="8" strokeWidth={width + 2.5} className={inkLine} />}
          <line x1="0" x2="24" y1="8" y2="8" strokeWidth={width} className={line} />
        </>
      )}
      {look !== 'earlier' && <Mark look={look} x={bar ? '7' : '12'} y={8} size={0.75} />}
    </svg>
  )
}

/** The names with their marks, in the order of the drawing. */
function Key({ rows, bar = false, className }: { rows: readonly Row[]; bar?: boolean; className?: string | undefined }): ReactElement {
  return (
    <ul data-slot="chart-key" className={cn('flex list-none flex-wrap gap-x-5 gap-y-1 font-body text-label', className)}>
      {rows.map(({ key, name, look }) => (
        <li key={key} className="flex min-w-0 items-center gap-2">
          <Swatch look={look} bar={bar} />
          <UntrustedText text={name} className="min-w-0" />
        </li>
      ))}
    </ul>
  )
}

/** Words on the drawing. They are cut where there is no room: the sentence and the table have them in full. */
function Label({ x, y, width, align, children }: { x: number; y: number; width: number; align: AxisLabel['align']; children: ReactNode }): ReactElement {
  const sides = { start: 'justify-start', center: 'justify-center', end: 'justify-end' }
  return (
    <foreignObject x={`${x}%`} y={y} width={`${width}%`} height="20">
      <div className={cn('flex h-5 min-w-0 items-center font-body text-caption text-foreground', sides[align])}>{children}</div>
    </foreignObject>
  )
}

/** A name and its last figure. The figure is never cut. */
function End({ row, model, marked, alone = false }: { row: Row; model: Model; marked: boolean; alone?: boolean }): ReactElement {
  const { t } = useTranslation('ui')
  const value = row.values.findLast((found) => found !== null)
  return (
    <span className={cn('flex min-w-0 items-center gap-1 bg-(--behind) px-1', (alone || row.look === 'first') && 'font-bold')}>
      {marked && row.look !== 'earlier' && (
        <svg aria-hidden="true" width="14" height="14" className="shrink-0">
          <Mark look={row.look} x="7" y={7} size={0.7} />
        </svg>
      )}
      {!alone && <span className="truncate">{t('chart.named', { name: plainName(row.name) })}</span>}
      <span className="shrink-0">{model.write(value)}</span>
    </span>
  )
}

/** The labels below the drawing: fewer where it is narrow. */
function Axis({ points, narrow = 6, wide = 12 }: { points: Model['points']; narrow?: number; wide?: number }): ReactElement {
  // A day such as "28 Sep" needs more room than a month.
  const long = points.reduce((most, { short }) => Math.max(most, short.length), 0) > 4 && points.length > narrow
  const draw = (most: number, className: string): ReactElement => (
    <g className={className}>
      {axisLabels(points.length, most).map(({ at, start, width, align }) => (
        <Label key={at} x={start} y={PLOT.height + 5} width={width} align={align}>
          <span className="truncate">{plainName(points[at]?.short)}</span>
        </Label>
      ))}
    </g>
  )
  return (
    <>
      {draw(long ? 4 : narrow, '@md/chart:hidden')}
      {draw(long ? 8 : wide, 'hidden @md/chart:block')}
    </>
  )
}

/**
 * A native slider over the whole drawing: one stop for Tab, arrow keys, Home and End, and a finger can land
 * anywhere. The browser would measure from the middle of its handle, which misses the columns near the
 * edges, so a pointer is measured here.
 */
function Picker({
  count,
  index,
  text,
  onPick,
  names,
}: {
  count: number
  index: number
  text: string
  onPick: (index: number) => void
  names: string
}): ReactElement {
  const pressed = useRef(false)
  const land = (event: PointerEvent<HTMLInputElement>): void => {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    if (width > 0) onPick(Math.min(Math.max(Math.floor(((event.clientX - left) / width) * count), 0), count - 1))
  }
  const release = (): void => {
    pressed.current = false
  }
  return (
    <input
      type="range"
      data-slot="chart-slider"
      min={0}
      max={count - 1}
      step={1}
      value={index}
      aria-labelledby={names}
      aria-valuetext={text}
      onChange={(event) => {
        if (!pressed.current) onPick(event.target.valueAsNumber)
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        pressed.current = true
        // The browser refuses to capture a pointer that a test made up.
        if (event.nativeEvent.isTrusted) event.currentTarget.setPointerCapture(event.pointerId)
        land(event)
      }}
      onPointerMove={(event) => pressed.current && land(event)}
      onPointerUp={release}
      onPointerCancel={release}
      className="absolute inset-0 m-0 size-full cursor-crosshair touch-pan-y opacity-0 print:hidden"
    />
  )
}

/** The chosen point. The last one until people choose, also after new figures arrive. */
function useChosen(count: number): [number, (index: number) => void] {
  const [chosen, setChosen] = useState<number>()
  return [Math.min(chosen ?? count - 1, count - 1), setChosen]
}

const box = 'relative focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ring'

/** The same values as the drawing. */
function Numbers({ model, pointName, headline }: { model: Model; pointName: string; headline: string }): ReactElement {
  return (
    <Table aria-labelledby={headline}>
      <TableHeader>
        <TableRow>
          <TableHead>{pointName}</TableHead>
          {model.rows.map(({ key, name }) => (
            <TableHead key={key} className="min-w-24 whitespace-normal">
              <UntrustedText text={name} />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {model.points.map(({ key, long }, at) => (
          <TableRow key={key}>
            <TableHead scope="row" className="min-w-24 text-label font-normal tracking-normal whitespace-normal normal-case">
              <UntrustedText text={long} />
            </TableHead>
            {model.rows.map((row) => (
              <TableCell key={row.key} className={row.values[at] === null ? 'text-muted-foreground' : 'font-mono'}>
                {model.write(row.values[at])}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** What all charts have in common: the box, the numbers below, and what stands there without a drawing. */
function ChartBox({
  kind,
  model,
  points,
  headline,
  limit = MAX_DATASETS,
  children,
  className,
  ...rest
}: BoxProps & {
  kind: string
  model: Model
  /** What one point is called, and whether the table is open at first. */
  points: Pick<ChartPoints, 'pointName' | 'numbersOpen'>
  headline: string
  limit?: number
  children: () => ReactNode
}): ReactElement {
  const { t } = useTranslation('ui')
  const { dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const numbers = <Numbers model={model} pointName={points.pointName} headline={headline} />
  const count = model.rows.length
  return (
    <div data-slot={kind} className={cn('@container/chart flex w-full min-w-0 flex-col gap-5', className)} {...props}>
      {!model.filled ? (
        <NoChart status="empty" />
      ) : count > limit ? (
        <>
          <Text>{t('chart.tooMany', { most: limit, count })}</Text>
          {numbers}
        </>
      ) : (
        <>
          {children()}
          {/* Nobody can press the button on paper. Closed numbers leave no gap there, open ones are printed. */}
          <Collapsible variant="plain" defaultOpen={points.numbersOpen} className="print:not-has-data-panel-open:hidden">
            <CollapsibleTrigger className="flex min-h-11 cursor-pointer items-center gap-2 font-body text-body print:hidden">
              <CollapsibleArrow />
              {t('chart.numbers')}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3">{numbers}</CollapsibleContent>
          </Collapsible>
        </>
      )}
    </div>
  )
}

/** The chosen point in words. Hidden from screen readers, because the slider says the same. Paper has no chosen point. */
function Sentence({ children }: { children: string }): ReactElement {
  return (
    <Text size="label" aria-hidden="true" data-slot="chart-sentence" className="border-s-4 border-foreground ps-3 print:hidden">
      {children}
    </Text>
  )
}

/** Lines across the drawing with their figures, and the line of zero. The reading line keeps away from the figures. */
function Grid({
  scale,
  ticks,
  model,
  x = 0,
  avoid,
}: {
  scale: Scale
  ticks: readonly number[]
  model: Model
  /** Where the figures start, in pixels. */
  x?: number
  /** Where the words of the goal stand, from top to bottom. */
  avoid?: readonly [number, number] | undefined
}): ReactElement {
  const y = (value: number): number => round(PLOT.height * (1 - scale.share(value)))
  return (
    <>
      {ticks.map((value) => {
        const line = y(value)
        const covered = avoid !== undefined && line - 18 < avoid[1] && line > avoid[0]
        return (
          <g key={value}>
            <line x1="0" x2="100%" y1={line} y2={line} className="stroke-border-quiet forced-colors:stroke-[GrayText]" />
            {!covered && (
              <text
                x={x}
                y={line}
                dy="-5"
                strokeWidth="4"
                className={cn('fill-muted-foreground font-mono text-caption [paint-order:stroke] forced-colors:fill-[CanvasText] print:stroke-none', gap)}
              >
                {model.writeShort(value)}
              </text>
            )}
          </g>
        )
      })}
      <line x1="0" x2="100%" y1={y(0)} y2={y(0)} className="stroke-border forced-colors:stroke-[CanvasText]" />
    </>
  )
}

const isWhole = (model: Model, format: Intl.NumberFormatOptions | undefined, more: readonly number[] = []): boolean =>
  format?.style !== 'percent' && [...model.rows.flatMap(({ values }) => values), ...more].every((value) => value === null || Number.isInteger(value))

/**
 * How figures change over time, with an optional goal. Belongs inside a `ChartFigure`.
 * @renders `<div>` with an `<svg>`, a slider and a table
 */
export function LineChart({ points, pointName, datasets, goal, format, sentence, numbersOpen, ...props }: LineChartProps): ReactElement {
  const headline = useHeadline('LineChart')
  const { t } = useTranslation('ui')
  const model = useModel({ points, datasets, format })
  const count = model.points.length
  const [index, choose] = useChosen(count)
  const target = finite(goal)

  const draw = (): ReactNode => {
    const { rows } = model
    const scale = scaleOf([...rows.flatMap(({ values }) => values), target])
    const y = (value: number): number => round(PLOT.height * (1 - scale.share(value)))
    const x = (at: number): string => `${across(at, count)}%`
    const text = sentence ? plainSentence(sentence(index)) : model.say(index, rows, target ?? undefined)

    // Two short names fit beside their lines. Others would cover them, so they stand in a column, or in a key where it is narrow.
    const column = rows.length > 2 || (rows.length === 2 && rows.some(({ name }) => plainName(name).length > SHORT_NAME))
    const marked = rows.filter(({ look }) => look !== 'earlier').length > 1
    // The points that a name can lie over. A figure alone is shorter.
    const tail = Math.max(2, Math.ceil(count * (rows.length === 1 ? 0.2 : 0.5)))
    const ends = rows.map(({ values }) => y(values.findLast((value) => value !== null) ?? 0))
    const places = column
      ? spread(
          ends.map((end) => end - NAME_MIDDLE),
          PLOT.height - NAME_MIDDLE,
        )
      : namePlaces(rows.map(({ values }) => values.slice(-tail).flatMap((value) => (value === null ? [] : [y(value)]))))
    const goalLine = target === null ? undefined : y(target)
    const goalLabel = goalLine === undefined ? 0 : goalLine + 24 > PLOT.height ? goalLine - 22 : goalLine + 3
    const every = Math.ceil(count / 6)

    return (
      <div className="flex flex-col gap-3">
        {rows.length > 1 && <Key rows={rows} className={column ? '@md/chart:hidden print:flex' : 'hidden print:flex'} />}
        <div className={cn('grid', column && '@md/chart:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] @2xl/chart:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]')}>
          <div dir="ltr" className={cn(box, 'h-64')}>
            <svg aria-hidden="true" width="100%" height="100%" className="block overflow-visible">
              <svg aria-hidden="true" y={PLOT.above} height={PLOT.height} className="overflow-visible">
                <line
                  data-slot="chart-reading-line"
                  x1={x(index)}
                  x2={x(index)}
                  y1="0"
                  y2={PLOT.height}
                  className="stroke-muted-foreground forced-colors:stroke-[CanvasText] print:hidden"
                />
                <Grid
                  scale={scale}
                  ticks={ticksOf(scale, isWhole(model, format, target === null ? [] : [target])).filter((value) => value !== target)}
                  model={model}
                  avoid={goalLine === undefined ? undefined : [Math.min(goalLine, goalLabel), Math.max(goalLine, goalLabel + 20)]}
                />
                {goalLine !== undefined && (
                  <>
                    <line data-slot="chart-goal" x1="0" x2="100%" y1={goalLine} y2={goalLine} strokeWidth="1.5" strokeDasharray="6 4" className={inkLine} />
                    <Label x={0} y={goalLabel} width={40} align="start">
                      <span className="truncate">{t('chart.goal', { value: model.write(target) })}</span>
                    </Label>
                  </>
                )}
                {/* The first dataset is the most important one, so it is drawn last and lies on top. */}
                {rows.toReversed().map(({ key, look, values }) => {
                  const { line, width, edge } = paints[look]
                  const segments = (strokeWidth: number, className: string): ReactNode =>
                    values.map((value, at) => {
                      const before = values[at - 1] ?? null
                      if (value === null || before === null) return null
                      return (
                        <line
                          key={model.points[at]?.key}
                          x1={x(at - 1)}
                          y1={y(before)}
                          x2={x(at)}
                          y2={y(value)}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                          className={className}
                        />
                      )
                    })
                  return (
                    <g key={key} data-slot="chart-line" data-look={look}>
                      {edge && segments(width + 2.5, inkLine)}
                      {segments(width, line)}
                      {values.map((value, at) => {
                        if (value === null) return null
                        const alone = (values[at - 1] ?? null) === null && (values[at + 1] ?? null) === null
                        const chosen = at === index && look !== 'earlier'
                        const placed = marked && look !== 'earlier' && (count - 1 - at) % every === 0
                        // A figure between two gaps has no line, so without a mark it would be lost.
                        return chosen || alone || placed ? (
                          <Mark key={model.points[at]?.key} look={look} x={x(at)} y={y(value)} size={chosen ? 1 : 0.7} />
                        ) : null
                      })}
                    </g>
                  )
                })}
                {!column &&
                  rows.map((row, at) => (
                    <Label key={row.key} x={40} y={places[at] ?? 0} width={60} align="end">
                      <End row={row} model={model} marked={marked} alone={rows.length === 1} />
                    </Label>
                  ))}
                <Axis points={model.points} />
              </svg>
            </svg>
            <Picker count={count} index={index} text={text} onPick={choose} names={headline} />
          </div>
          {column && (
            <div dir="ltr" className="hidden h-64 @md/chart:block">
              <svg aria-hidden="true" width="100%" height="100%" className="block overflow-visible">
                <svg aria-hidden="true" y={PLOT.above} height={PLOT.height} className="overflow-visible">
                  {rows.map((row, at) => (
                    <g key={row.key} data-slot="chart-name">
                      {row.values.at(-1) !== null && (
                        <line
                          x1="0"
                          x2="16"
                          y1={ends[at]}
                          y2={(places[at] ?? 0) + NAME_MIDDLE}
                          className="stroke-muted-foreground forced-colors:stroke-[CanvasText]"
                        />
                      )}
                      <svg aria-hidden="true" x="18" className="overflow-visible">
                        <Label x={0} y={places[at] ?? 0} width={92} align="start">
                          <End row={row} model={model} marked />
                        </Label>
                      </svg>
                    </g>
                  ))}
                </svg>
              </svg>
            </div>
          )}
        </div>
        <Sentence>{text}</Sentence>
      </div>
    )
  }
  return (
    <ChartBox kind="line-chart" model={model} points={{ pointName, numbersOpen }} headline={headline} {...props}>
      {draw}
    </ChartBox>
  )
}

/** How many letters a name beside its line may have: about a third of a narrow drawing. */
const SHORT_NAME = 16

/** From the top of a label to the middle of its words. */
const NAME_MIDDLE = 10

/** A sentence of the app may hold a name from outside. */
const plainSentence = (sentence: string): string => plainName(sentence, 600)

/** Upright bars, side by side for each point. */
function Bars({
  model,
  rows,
  scale,
  height,
  index,
  marks = '',
}: {
  model: Model
  rows: readonly Row[]
  scale: Scale
  height: number
  index: number
  marks?: string | undefined
}): ReactElement {
  const slot = 100 / model.points.length
  // A few bars do not become blocks.
  const group = Math.min(slot * 0.76, 12 * rows.length)
  const margin = (slot - group) / 2
  const width = group / rows.length
  const zero = height * (1 - scale.share(0))
  return (
    <>
      {model.points.map(({ key }, at) => (
        <g key={key}>
          {rows.map((row, order) => {
            const value = row.values[at] ?? null
            if (value === null) return null
            const { fill, edge } = paints[row.look]
            const top = height * (1 - scale.share(value))
            const left = at * slot + margin + order * width
            return (
              <g key={row.key}>
                <rect
                  data-slot="chart-bar"
                  data-look={row.look}
                  x={`${round(left + (rows.length > 1 ? width * 0.06 : 0))}%`}
                  y={round(Math.min(top, zero))}
                  width={`${round(rows.length > 1 ? width * 0.88 : width)}%`}
                  height={round(Math.abs(top - zero))}
                  strokeWidth="1"
                  className={cn(fill, edge && inkLine)}
                />
                {rows.length > 1 && row.look !== 'earlier' && (
                  <g className={marks}>
                    <Mark look={row.look} x={`${round(left + width / 2)}%`} y={round(value < 0 ? top + 9 : top - 9)} size={0.6} />
                  </g>
                )}
              </g>
            )
          })}
        </g>
      ))}
      <rect
        data-slot="chart-reading-line"
        x={`${round(index * slot + margin)}%`}
        y={height + 3}
        width={`${round(group)}%`}
        height="3"
        className={cn('print:hidden', paints.first.fill)}
      />
    </>
  )
}

/** A mark is about 9 pixels wide. With more bars than this they would cover each other. */
const marksFor = (bars: number): string => (bars <= 24 ? '' : bars <= 40 ? 'hidden @md/chart:block' : 'hidden')

/**
 * Compares figures for a few points, for one dataset or several side by side. Belongs inside a `ChartFigure`.
 * @renders `<div>` with an `<svg>`, a slider and a table
 */
export function BarChart({ points, pointName, datasets, format, sentence, numbersOpen, ...props }: BarChartProps): ReactElement {
  const headline = useHeadline('BarChart')
  const model = useModel({ points, datasets, format })
  const count = model.points.length
  const [index, choose] = useChosen(count)

  const draw = (): ReactNode => {
    const { rows } = model
    const scale = scaleOf(rows.flatMap(({ values }) => values))
    const text = sentence ? plainSentence(sentence(index)) : model.say(index)
    return (
      <div className="flex flex-col gap-3">
        {rows.length > 1 && <Key rows={rows} bar />}
        {/* A bar would cover the figures of the scale, so they have their own column. */}
        <div dir="ltr" className={cn(box, 'ms-10 h-64')}>
          <svg aria-hidden="true" width="100%" height="100%" className="block overflow-visible">
            <svg aria-hidden="true" y={PLOT.above} height={PLOT.height} className="overflow-visible">
              <Grid scale={scale} ticks={ticksOf(scale, isWhole(model, format))} model={model} x={-40} />
              <Bars model={model} rows={rows} scale={scale} height={PLOT.height} index={index} marks={marksFor(rows.length * count)} />
              <Axis points={model.points} />
            </svg>
          </svg>
          <Picker count={count} index={index} text={text} onPick={choose} names={headline} />
        </div>
        <Sentence>{text}</Sentence>
      </div>
    )
  }
  return (
    <ChartBox kind="bar-chart" model={model} points={{ pointName, numbersOpen }} headline={headline} {...props}>
      {draw}
    </ChartBox>
  )
}

/** How high one of the small drawings is, in pixels. */
const SMALL = 72

/**
 * One small bar chart for each kind, all on one scale, so no colours and no key are needed. Choosing a point in
 * one chooses it in all. Belongs inside a `ChartFigure`.
 * @renders `<div>` with a list of `<svg>`s, their sliders and one table
 */
export function SmallMultiples({ points, pointName, datasets, format, numbersOpen, ...props }: SmallMultiplesProps): ReactElement {
  const headline = useHeadline('SmallMultiples')
  const id = useId()
  const model = useModel({ points, datasets, format })
  const count = model.points.length
  const [index, choose] = useChosen(count)

  const draw = (): ReactNode => {
    const scale = scaleOf(model.rows.flatMap(({ values }) => values))
    const zero = SMALL * (1 - scale.share(0))
    return (
      <ul className="grid list-none grid-cols-2 gap-6">
        {model.rows.map((dataset) => {
          const row: Row = { ...dataset, look: 'first' }
          const text = model.say(index, [row])
          return (
            <li key={row.key} className="flex min-w-0 flex-col justify-end gap-2">
              <Text size="label" render={<div />}>
                <strong id={`${id}-${row.key}`}>
                  <UntrustedText text={row.name} />
                </strong>
                {/* The slider says it. */}
                <span aria-hidden="true" data-slot="chart-sentence" className="block print:hidden">
                  {text}
                </span>
              </Text>
              <div className={count < 6 ? 'w-full max-w-32' : 'w-full'}>
                <div dir="ltr" className={box}>
                  <svg aria-hidden="true" width="100%" height={SMALL + 6} className="block overflow-visible">
                    <line x1="0" x2="100%" y1={zero} y2={zero} className="stroke-border forced-colors:stroke-[CanvasText]" />
                    <Bars model={model} rows={[row]} scale={scale} height={SMALL} index={index} />
                  </svg>
                  <Picker count={count} index={index} text={text} onPick={choose} names={`${id}-${row.key}`} />
                </div>
                <div aria-hidden="true" className="flex justify-between gap-2 pt-1 font-body text-caption">
                  <span className="truncate">{plainName(model.points[0]?.short)}</span>
                  {count > 1 && <span className="max-w-1/2 shrink-0 truncate">{plainName(model.points.at(-1)?.short)}</span>}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <ChartBox kind="small-multiples" model={model} points={{ pointName, numbersOpen }} headline={headline} limit={Number.POSITIVE_INFINITY} {...props}>
      {draw}
    </ChartBox>
  )
}

type DrawingProps = Omit<ComponentProps<'svg'>, 'children' | 'dangerouslySetInnerHTML' | 'values' | 'max'>

/** Every prop of `<svg>`, except `children`, and these. */
export type BarProps = DrawingProps & {
  /** How long the bar is, from 0 to `max`. A figure outside is drawn at the nearest end. */
  value: number
  /**
   * The figure of a full bar. Use the same for every bar that people compare.
   * @default 100
   */
  max?: number | undefined
  /** Another figure to compare with, such as the whole company, drawn as an upright line. Say in words what it is. */
  mark?: number | undefined
}

/**
 * One bar for a table cell or a list. Screen readers skip it, so the figure stands beside it as text.
 * @renders `<svg>`
 */
export function Bar({ value, max = 100, mark, className, ...rest }: BarProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'svg'>
  const place = (figure: number): string => {
    const share = figure / max
    return `${Number.isNaN(share) || max <= 0 ? 0 : round(Math.min(Math.max(share, 0), 1) * 100)}%`
  }
  return (
    <svg data-slot="bar" aria-hidden="true" width="100%" height="20" className={cn('block', className)} {...props}>
      <line x1="0" x2="100%" y1="19.5" y2="19.5" className="stroke-border-quiet forced-colors:stroke-[GrayText]" />
      <rect data-slot="bar-value" x="0" y="4" width={place(value)} height="12" className={paints.first.fill} />
      {mark !== undefined && !Number.isNaN(mark) && (
        <svg aria-hidden="true" data-slot="bar-mark" x={place(mark)} className="overflow-visible">
          <rect x="-3" y="0" width="6" height="20" className="fill-behind forced-colors:fill-[Canvas]" />
          <rect x="-1" y="0" width="2" height="20" className={paints.first.fill} />
        </svg>
      )}
    </svg>
  )
}

/** Every prop of `<svg>`, except `children`, and these. */
export type SparklineProps = DrawingProps & {
  /** The figures, in order. `null` is a gap. The scale starts at zero. */
  values: readonly (number | null)[]
  /** The height, such as `h-16`. It is as wide as its place. */
  className?: string | undefined
}

/**
 * A small line without axes, for a card or a table row. Screen readers skip it, so say beside it what it shows.
 * @renders `<svg>`
 */
export function Sparkline({ values, className, ...rest }: SparklineProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'svg'>
  const found = values.map(finite)
  const scale = scaleOf(found)
  const last = found.findLastIndex((value) => value !== null)
  // Room for the mark at the end, and for half a line at the top and the bottom.
  const x = (at: number): string => `${round(1 + (found.length > 1 ? at / (found.length - 1) : 1) * 96)}%`
  const y = (value: number): string => `${round(94 - scale.share(value) * 86)}%`
  return (
    <svg data-slot="sparkline" aria-hidden="true" width="100%" className={cn('block h-10 overflow-visible', className)} {...props}>
      {found.map((value, at) => {
        const before = found[at - 1] ?? null
        if (value === null || (before === null && (at === last || (found[at + 1] ?? null) !== null))) return null
        // A round end makes a dot of a figure between two gaps.
        const from = before === null ? at : at - 1
        return (
          <line
            key={x(at)}
            x1={x(from)}
            y1={y(before ?? value)}
            x2={x(at)}
            y2={y(value)}
            strokeWidth={from === at ? 4 : 2}
            strokeLinecap="round"
            className={paints.first.line}
          />
        )
      })}
      {last >= 0 && (
        <svg aria-hidden="true" data-slot="sparkline-end" x={x(last)} y={y(found[last] ?? 0)} className="overflow-visible">
          <rect x="-4" y="-4" width="8" height="8" className={paints.first.fill} />
        </svg>
      )}
    </svg>
  )
}
