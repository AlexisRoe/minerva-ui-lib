import { useDirection } from '@base-ui/react/direction-provider'
import { useRender } from '@base-ui/react/use-render'
import { type ComponentProps, type KeyboardEvent, type MouseEvent, type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { columnWeekday, localeOf } from '../lib/locale.ts'

/*
 * It counts what a team reported, never what one person did: the props
 * take dates and numbers, and there is no place for a name (threat model TM9). Both components are
 * closed on purpose (spec 6.2): no children.
 *
 * A day with reports also shows how many, because its fill alone would carry the state by colour
 * (spec 6.1, rule 6). Dates are plain calendar days, so all arithmetic is in UTC.
 */

const DAY = 86_400_000
const parse = (date: string): Date => new Date(`${date}T00:00:00Z`)
const iso = (date: Date): string => date.toISOString().slice(0, 10)

/** Every prop of `<button>`, except `children`, and these. */
export type ActivityDayCellProps = Omit<ComponentProps<'button'>, 'children' | 'dangerouslySetInnerHTML' | 'type' | 'onSelect'> & {
  /** The day, as `2026-12-23`. */
  date: string
  /** How many emails the whole team reported on that day. */
  reports: number
  /** Marks the day as the chosen one. */
  selected?: boolean | undefined
  /** Called with the day when someone chooses it, and makes the day a button. Leave it out for a day that only shows. */
  onSelect?: ((date: string) => void) | undefined
}

/**
 * One day of the team's calendar. `ActivityCalendar` places them; use it alone only in a legend.
 * @renders `<span>`, or `<button>` with `onSelect`
 */
export function ActivityDayCell({ date, reports, selected = false, onSelect, className, onClick, ref, ...rest }: ActivityDayCellProps): ReactElement | null {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'button'>
  const { t, i18n } = useTranslation('ui')
  const day = parse(date)
  const long = new Intl.DateTimeFormat(localeOf(i18n.language), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(day)
  return useRender({
    defaultTagName: 'span',
    render: onSelect ? <button type="button" /> : undefined,
    ref,
    props: {
      'data-slot': 'activity-day-cell',
      'data-date': date,
      'data-reports': reports > 0 ? '' : undefined,
      'data-selected': selected ? '' : undefined,
      ...(onSelect ? { 'aria-pressed': selected } : {}),
      ...props,
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (!event.defaultPrevented) onSelect?.(date)
      },
      className: cn(
        'flex min-h-11 w-full min-w-6 flex-col items-center rounded-sm p-1 font-body text-label leading-4 font-bold tracking-normal text-foreground',
        'data-reports:bg-day-reports data-selected:bg-foreground data-selected:text-background',
        onSelect && 'cursor-pointer',
        className,
      ),
      children: (
        <>
          <span className="sr-only">{t('activityCalendar.day', { date: long, reports: t('activityCalendar.reports', { count: reports }) })}</span>
          <span aria-hidden="true">{day.getUTCDate()}</span>
          {reports > 0 && (
            <span aria-hidden="true" data-slot="activity-day-cell-count" className="font-body text-caption font-normal">
              {reports}
            </span>
          )}
        </>
      ),
    },
  })
}

/** Every prop of `<div>`, except `children`, and these. */
export type ActivityCalendarProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** The month, as `2026-12`. */
  month: string
  /** Reports of the whole team per day: `{ '2026-12-03': 4 }`. Days left out have none. */
  totals: Readonly<Record<string, number>>
  /** The chosen day, as `2026-12-03`. Without it, the sentence below the calendar gives the total of the month. */
  selected?: string | undefined
  /** Called with the day someone chose, and makes the days buttons. Leave it out for a calendar that only shows. */
  onSelectedChange?: ((date: string) => void) | undefined
  /**
   * The first column: 1 is Monday, 0 or 7 is Sunday.
   * @default 1
   */
  weekStartsOn?: number | undefined
}

/** The days of the month in rows of seven, with `undefined` before the first and after the last. */
function weeksOf(month: string, weekStartsOn: number): (string | undefined)[][] {
  const first = parse(`${month}-01`)
  const days: (string | undefined)[] = Array.from({ length: (first.getUTCDay() - weekStartsOn + 14) % 7 }, () => undefined)
  for (let day = first; day.getUTCMonth() === first.getUTCMonth(); day = new Date(day.getTime() + DAY)) days.push(iso(day))
  while (days.length % 7 !== 0) days.push(undefined)
  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7))
}

const steps: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/**
 * What a team reported in one month, day by day. Totals only: it never shows who reported.
 * @renders `<div>` with a table
 */
export function ActivityCalendar({ month, totals, selected, onSelectedChange, weekStartsOn = 1, className, ...rest }: ActivityCalendarProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const { t, i18n } = useTranslation('ui')
  const direction = useDirection()
  const [focused, setFocused] = useState<string>()
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error(`ActivityCalendar: month is "${month}", but must look like "2026-12".`)

  const format = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => new Intl.DateTimeFormat(localeOf(i18n.language), { ...options, timeZone: 'UTC' })
  const weeks = weeksOf(month, weekStartsOn)
  const days = weeks.flat().filter((day) => day !== undefined)
  const reportsOn = (day: string): number => totals[day] ?? 0
  const inMonth = (day: string | undefined): string | undefined => (day !== undefined && days.includes(day) ? day : undefined)
  // One day at a time is in the Tab order.
  const reachable = inMonth(focused) ?? inMonth(selected) ?? days[0]
  const chosen = inMonth(selected)
  const summary = chosen
    ? t('activityCalendar.day', {
        date: format({ day: 'numeric', month: 'long' }).format(parse(chosen)),
        reports: t('activityCalendar.reports', { count: reportsOn(chosen) }),
      })
    : t('activityCalendar.month', { reports: t('activityCalendar.reports', { count: days.reduce((sum, day) => sum + reportsOn(day), 0) }) })

  function move(event: KeyboardEvent<HTMLElement>, from: string): void {
    const along = steps[event.key]
    if (along === undefined) return
    // The days run with the lines, so the next one is at the left in a language from right to left.
    const step = direction === 'rtl' && event.key !== 'ArrowUp' && event.key !== 'ArrowDown' ? -along : along
    event.preventDefault()
    const target = inMonth(iso(new Date(parse(from).getTime() + step * DAY)))
    if (target) event.currentTarget.closest('table')?.querySelector<HTMLElement>(`[data-date="${target}"]`)?.focus()
  }

  return (
    <div data-slot="activity-calendar" className={cn('flex min-w-0 flex-col gap-3 text-foreground', className)} {...props}>
      <table className="w-full table-fixed border-separate border-spacing-0.5">
        <caption className="pb-3 text-start font-body text-label font-normal">
          {format({ month: 'long', year: 'numeric' }).format(parse(`${month}-01`))}
        </caption>
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, column) => {
              // 4 January 1970 was a Sunday.
              const day = new Date((3 + weekStartsOn + column) * DAY)
              return (
                <th
                  key={day.getTime()}
                  scope="col"
                  data-slot="activity-weekday"
                  className="pb-1 font-body text-label font-normal tracking-normal text-muted-foreground"
                >
                  <span className="sr-only">{format({ weekday: 'long' }).format(day)}</span>
                  <span aria-hidden="true">{columnWeekday(day.getTime(), localeOf(i18n.language))}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.find((day) => day !== undefined)}>
              {/* The empty places of the first and the last week. */}
              {week[0] === undefined && <td colSpan={week.lastIndexOf(undefined) + 1} />}
              {week.map((day) =>
                day === undefined ? null : (
                  <td key={day} className="p-0">
                    {onSelectedChange ? (
                      <ActivityDayCell
                        date={day}
                        reports={reportsOn(day)}
                        selected={day === selected}
                        onSelect={onSelectedChange}
                        tabIndex={day === reachable ? 0 : -1}
                        onFocus={() => setFocused(day)}
                        onKeyDown={(event) => move(event, day)}
                      />
                    ) : (
                      <ActivityDayCell date={day} reports={reportsOn(day)} selected={day === selected} />
                    )}
                  </td>
                ),
              )}
              {week[6] === undefined && <td colSpan={7 - week.indexOf(undefined)} />}
            </tr>
          ))}
        </tbody>
      </table>
      <p data-slot="activity-calendar-summary" role="status" className="font-body text-label font-normal">
        {summary}
      </p>
    </div>
  )
}
