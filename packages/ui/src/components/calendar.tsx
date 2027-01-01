import { useDirection } from '@base-ui/react/direction-provider'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ComponentProps, createContext, type KeyboardEvent, type ReactElement, use, useEffect, useRef, useState } from 'react'
import { type DateRange, type DayButtonProps, DayPicker, getDefaultClassNames, type Matcher } from 'react-day-picker'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { addDays, checkDay, type DatePeriod, type DayLimits, dayTime, firstWeekday, longDay, longMonth, todayIn, validDay } from '../lib/dates.ts'
import { columnWeekday, commaOf, localeOf } from '../lib/locale.ts'
import { buttonVariants } from './button.tsx'

/*
 * Adapted from shadcn's base-nova Calendar (shadcn 4.24.1) on react-day-picker 10.0.3. This is the
 * only file that may import that package, and none of its names or types leave it (ADR 0048).
 * `pnpm check:isolated` and `pnpm check:package` make sure. Changes from shadcn:
 * - Days are `YYYY-MM-DD` strings, never a `Date`. Inside, every day is midnight in UTC, so neither
 *   the time zone of the device nor a change of the clocks can move it.
 * - Names, the first day of the week and all labels come from `Intl` and the `ui` namespace, not
 *   from the package's locales, which are English unless each one is loaded.
 * - Square days with an ink edge. The chosen day is reversed, today is underlined and named in words.
 * - Days of the months before and after are left out, so that each day is there once.
 * - The chosen day stays chosen when it is pressed again.
 * - Home and End stop at the nearest day that can be chosen, for example when weekends are blocked.
 */

export type { DatePeriod } from '../lib/dates.ts'

/** What every calendar takes: all props of `<div>` that make sense, and these. */
type CalendarBaseProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'onChange'> &
  DayLimits & {
    /** The earliest day that can be chosen, as `2026-10-01`. */
    min?: string | undefined
    /** The latest day that can be chosen, as `2026-10-31`. */
    max?: string | undefined
    /** Days between them that cannot be chosen: a list, or a function that says `true` for such a day. */
    blocked?: DayLimits['blocked']
    /**
     * The month shown at first, as `2026-10`.
     * @default the month of the value, or this month
     */
    defaultMonth?: string | undefined
    /**
     * How many months stand side by side. Below each other where there is no room.
     * @default 1
     */
    months?: 1 | 2 | undefined
    /**
     * The day that is marked as today, as `2026-10-01`. Set it if your app works in another time zone than the device.
     * @default today on the device
     */
    today?: string | undefined
    /**
     * The first column: 1 is Monday, 0 or 7 is Sunday.
     * @default what is usual where the language is spoken
     */
    weekStartsOn?: number | undefined
  }

/** One day. */
type SingleProps = {
  /**
   * What people choose: `single` is one day, `multiple` several days, `range` a period with a first and a last day.
   * @default 'single'
   */
  mode?: 'single' | undefined
  /** What is chosen, when your app decides: a day such as `2026-10-01` or `null`, a list of days, or a `DatePeriod`. Needs `onValueChange`. */
  value?: string | null | undefined
  /** What is chosen at first, when the calendar keeps track itself. */
  defaultValue?: string | null | undefined
  /** Called with what is chosen now, in the same form as `value`. */
  onValueChange?: ((value: string) => void) | undefined
}

/** Several days. */
type MultipleProps = {
  mode: 'multiple'
  value?: readonly string[] | undefined
  defaultValue?: readonly string[] | undefined
  onValueChange?: ((value: string[]) => void) | undefined
}

/** A period. */
type RangeProps = {
  mode: 'range'
  value?: DatePeriod | undefined
  defaultValue?: DatePeriod | undefined
  onValueChange?: ((value: DatePeriod) => void) | undefined
}

/** Every prop of `<div>`, except `children`, and these. */
export type CalendarProps = CalendarBaseProps & (SingleProps | MultipleProps | RangeProps)

type Value = string | null | readonly string[] | DatePeriod

/** Midnight in UTC. The package gets no other dates. */
const toDate = (day: string): Date => new Date(dayTime(day))
const toDay = (date: Date): string => new Date(date.getTime()).toISOString().slice(0, 10)

const LimitsContext = createContext<DayLimits & { weekStartsOn: number }>({ weekStartsOn: 1 })

const none = Object.fromEntries(Object.keys(getDefaultClassNames()).map((name) => [name, '']))
const step = cn(buttonVariants({ variant: 'ghost' }), 'size-(--cell-size) min-h-0 p-0 aria-disabled:pointer-events-none aria-disabled:opacity-50')
const classNames = {
  ...none,
  months: 'relative flex flex-col gap-6 sm:flex-row',
  month: 'flex w-full min-w-0 flex-col gap-2',
  nav: 'absolute inset-x-0 top-0 flex items-center justify-between',
  button_previous: step,
  button_next: step,
  month_caption: 'flex h-(--cell-size) items-center justify-center px-(--cell-size)',
  caption_label: 'font-body text-label font-bold',
  month_grid: 'w-full border-collapse',
  weekday: 'pb-1 text-center font-body text-caption font-normal text-muted-foreground',
  // Square, with the line around it. Where there is less room a day gets narrower, but not lower.
  day: 'group/day w-[calc(var(--cell-size)+1px)] border border-border p-0 data-hidden:border-0',
}

function Chevron({ orientation }: { orientation?: 'up' | 'down' | 'left' | 'right' | undefined }): ReactElement {
  const Drawing = orientation === 'left' ? ChevronLeft : ChevronRight
  return <Drawing aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
}

function DayButton({ day, modifiers, className: _, onKeyDown, ...props }: DayButtonProps): ReactElement {
  const ref = useRef<HTMLButtonElement>(null)
  const { weekStartsOn, ...limits } = use(LimitsContext)
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  /** The package gives up on Home and End if the first or the last day of the week cannot be chosen. */
  function nearestInWeek(event: KeyboardEvent<HTMLButtonElement>): boolean {
    if (event.key !== 'Home' && event.key !== 'End') return false
    const here = toDay(day.date)
    const column = (day.date.getUTCDay() - weekStartsOn + 7) % 7
    let target = addDays(here, event.key === 'Home' ? -column : 6 - column)
    if (checkDay(target, limits) === undefined) return false
    while (target !== here && checkDay(target, limits) !== undefined) target = addDays(target, event.key === 'Home' ? 1 : -1)
    event.currentTarget.closest('table')?.querySelector<HTMLElement>(`[data-day="${target}"] button`)?.focus()
    return true
  }

  return (
    <button
      ref={ref}
      data-slot="calendar-day"
      aria-pressed={modifiers.selected === true}
      data-between={modifiers.between ? '' : undefined}
      className={cn(
        'relative flex h-(--cell-size) w-full min-w-6 cursor-pointer items-center justify-center font-body text-label font-normal text-foreground tabular-nums select-none',
        'transition-colors duration-120 hover:bg-accent focus-visible:z-10 in-data-[ground=dark]:focus-visible:shadow-focus-ring-night',
        'aria-pressed:bg-foreground aria-pressed:font-bold aria-pressed:text-background aria-pressed:hover:bg-foreground',
        'data-between:bg-accent data-between:font-normal data-between:text-accent-foreground data-between:hover:bg-accent',
        'group-data-today/day:font-bold group-data-today/day:underline group-data-today/day:decoration-2 group-data-today/day:underline-offset-4',
        'disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50',
      )}
      {...props}
      onKeyDown={(event) => {
        if (nearestInWeek(event)) event.preventDefault()
        else onKeyDown?.(event)
      }}
    />
  )
}

const components = { Chevron, DayButton }
/** The package only follows `selected` if somebody listens. What was chosen is worked out in `choose`. */
const followed = (): void => undefined

/** What the package needs to know about the value. */
function selection(mode: 'single' | 'multiple' | 'range', value: Value) {
  const day = (text: string | null): Date | undefined => {
    const valid = validDay(text, 'Calendar')
    return valid === null ? undefined : toDate(valid)
  }
  if (mode === 'multiple') {
    const selected = (value as readonly string[]).map(day).filter((date) => date !== undefined)
    return { props: { mode, selected, onSelect: followed }, first: selected[0] }
  }
  if (mode === 'range') {
    const { start, end } = value as DatePeriod
    const [from, to] = [day(start), day(end)]
    const selected: DateRange = { from, to }
    return { props: { mode, selected, onSelect: followed }, first: from ?? to }
  }
  const selected = day(value as string | null)
  return { props: { mode, selected, onSelect: followed }, first: selected }
}

/** The value after somebody pressed a day. */
function choose(mode: 'single' | 'multiple' | 'range', value: Value, day: string): Exclude<Value, null> {
  if (mode === 'multiple') {
    const days = value as readonly string[]
    return days.includes(day) ? days.filter((other) => other !== day) : [...days, day].sort()
  }
  if (mode === 'range') {
    const { start, end } = value as DatePeriod
    return start !== null && end === null && day >= start ? { start, end: day } : { start: day, end: null }
  }
  return day
}

/**
 * A month to choose one day, several days or a period. In a form take a `DatePicker` or a `DateRangePicker`, where people can type as well.
 * @renders `<div>`
 */
export function Calendar({
  mode = 'single',
  value: valueProp,
  defaultValue,
  onValueChange,
  min,
  max,
  blocked,
  defaultMonth,
  months = 1,
  today = todayIn(),
  weekStartsOn,
  className,
  ...props
}: CalendarProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const language = localeOf(i18n.language)
  const direction = useDirection()
  const empty: Value = mode === 'multiple' ? [] : mode === 'range' ? { start: null, end: null } : null
  const [kept, setKept] = useState<Value>(defaultValue ?? empty)
  const value: Value = valueProp === undefined ? kept : valueProp
  const { props: selected, first } = selection(mode, value)
  const limits = { min: validDay(min, 'Calendar') ?? undefined, max: validDay(max, 'Calendar') ?? undefined, blocked }
  const week = (weekStartsOn ?? firstWeekday(language)) % 7
  const period = mode === 'range' ? (value as DatePeriod) : undefined

  const is =
    (day: string | null | undefined): Matcher =>
    (date) =>
      toDay(date) === day

  function press(date: Date): void {
    const next = choose(mode, value, toDay(date))
    setKept(next)
    ;(onValueChange as ((value: Exclude<Value, null>) => void) | undefined)?.(next)
  }

  return (
    <div
      data-slot="calendar"
      className={cn('flex w-fit flex-col gap-3 text-foreground [--cell-size:--spacing(9)] pointer-coarse:[--cell-size:--spacing(11)]', className)}
      {...props}
    >
      <LimitsContext value={{ ...limits, weekStartsOn: week }}>
        <DayPicker
          {...selected}
          onDayClick={press}
          dir={direction}
          timeZone="UTC"
          lang={language}
          today={toDate(today)}
          defaultMonth={defaultMonth === undefined ? (first ?? toDate(today)) : toDate(`${defaultMonth}-01`)}
          {...(limits.min === undefined ? {} : { startMonth: toDate(limits.min) })}
          {...(limits.max === undefined ? {} : { endMonth: toDate(limits.max) })}
          disabled={(date: Date) => checkDay(toDay(date), limits) !== undefined}
          modifiers={{
            first: is(period?.start),
            last: is(period?.end),
            between: (date: Date) => Boolean(period?.start && period.end && toDay(date) > period.start && toDay(date) < period.end),
          }}
          numberOfMonths={months}
          weekStartsOn={week as 0 | 1 | 2 | 3 | 4 | 5 | 6}
          classNames={classNames}
          components={components}
          formatters={{
            formatCaption: (date) => longMonth(toDay(date).slice(0, 7), language),
            formatDay: (date) => String(date.getUTCDate()),
            formatWeekdayName: (date) => columnWeekday(date.getTime(), language),
          }}
          labels={{
            labelNav: () => t('calendar.months'),
            labelPrevious: () => t('calendar.previous'),
            labelNext: () => t('calendar.next'),
            labelGrid: (date) => longMonth(toDay(date).slice(0, 7), language),
            labelWeekday: (date) => new Intl.DateTimeFormat(language, { weekday: 'long', timeZone: 'UTC' }).format(date.getTime()),
            labelDayButton: (date, { today: isToday, first: isFirst, last: isLast, between }) =>
              [
                longDay(toDay(date), language),
                isToday && t('calendar.today'),
                isFirst && t('calendar.first'),
                isLast && t('calendar.last'),
                between && t('calendar.between'),
              ]
                .filter(Boolean)
                .join(commaOf(language)),
          }}
        />
      </LimitsContext>
      <p data-slot="calendar-today" className="font-body text-caption font-normal text-muted-foreground">
        {t('calendar.todayIs', { date: longDay(today, language) })}
      </p>
    </div>
  )
}
