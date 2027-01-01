import { type ComponentProps, type ReactElement, useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from '../components/link.tsx'
import { ToggleGroup, ToggleGroupItem } from '../components/toggle-group.tsx'
import { cn } from '../lib/cn.ts'
import { commaOf, localeOf, shortWeekday } from '../lib/locale.ts'
import { UntrustedText } from '../security/untrusted-text.tsx'
import { isNow, isoDay, type Placed, parseDay, parseLocal, placeDay, visibleHours } from './week-layout.ts'

/*
 * The hour grid of a week. shadcn has no such component. The toolbar belongs to the app.
 *
 * Anyone can send an invitation, so a title is hostile until proven otherwise: it goes through
 * UntrustedText, and an address through Link. Closed on purpose (spec 6.2): no children.
 *
 * Where the calendar itself is narrower than 768px it shows one day, with buttons for the others. It
 * asks its own width and not the window's, because a panel often stands beside it.
 */

const DAY = 86_400_000
/** From an hour on, the time fits below the title. */
const ROOM_FOR_TIME = 60

/** A height in the grid. `--week-hour` is the height of one hour. */
const height = (minutes: number): string => `calc(var(--week-hour) * ${minutes / 60})`

/** One meeting. */
export interface WeekMeeting {
  /** Tells the meetings apart, so it is different for each one. */
  id: string
  /** What the meeting is called. Shown as text, whatever it contains. */
  title: string
  /** When it starts, as a local time without a zone: `2026-11-02T10:00`. */
  start: string
  /** When it ends, written like `start`. If it cannot be read or is not after the start, only the start is shown. */
  end: string
  /** Makes the meeting a link to a page of your app. Never an address from the invitation. */
  href?: string | undefined
}

/** Every prop of `<div>`, except `children`, and these. */
export type WeekCalendarProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** The first day, as `2026-11-02`. */
  weekStart: string
  /**
   * How many days, from 1 to 7.
   * @default 5
   */
  days?: number | undefined
  /** The meetings to show, in any order. Those outside the week are left out. */
  meetings: readonly WeekMeeting[]
  /** The local time now, as `2026-11-02T10:20`. Marks today, the time and the current meeting. Update it every minute. */
  now?: string | undefined
  /**
   * The first hour. A meeting before it adds the hours it needs.
   * @default 8
   */
  startHour?: number | undefined
  /**
   * The hour at which the grid ends. A meeting after it adds the hours it needs.
   * @default 18
   */
  endHour?: number | undefined
  /**
   * `day` shows one day at every width.
   * @default 'week'
   */
  view?: 'week' | 'day' | undefined
  /** The day shown where there is room for one only, as `2026-11-03`, when your app keeps it. Needs `onDayChange`. */
  day?: string | undefined
  /**
   * The day shown at first where there is room for one only, when the calendar keeps track itself.
   * @default today, or the first day
   */
  defaultDay?: string | undefined
  /** Called with the day someone chose, as `2026-11-03`. */
  onDayChange?: ((day: string) => void) | undefined
}

/**
 * Shows the meetings of a week in columns of hours. In a narrow place it shows one day, with buttons for the others.
 * @renders `<div>`
 */
export function WeekCalendar({
  weekStart,
  days: count = 5,
  meetings,
  now,
  startHour = 8,
  endHour = 18,
  view = 'week',
  day,
  defaultDay,
  onDayChange,
  className,
  ...rest
}: WeekCalendarProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const { t, i18n } = useTranslation('ui')
  const comma = commaOf(localeOf(i18n.language))
  const id = useId()
  const [picked, setPicked] = useState(defaultDay)
  const monday = parseDay(weekStart)
  if (monday === undefined) throw new Error(`WeekCalendar: weekStart is "${weekStart}", but must look like "2026-11-02".`)

  const unreadable = meetings
    .filter(({ start }) => parseLocal(start) === undefined)
    .map((meeting) => meeting.id)
    .join(', ')
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && unreadable) {
      console.error(
        `WeekCalendar: the start of these meetings cannot be read, so they are left out: ${unreadable}. Use a local time without a zone, such as "2026-11-02T10:00". See docs/components/week-calendar.md.`,
      )
    }
  }, [unreadable])

  const format = (options: Intl.DateTimeFormatOptions, time: number): string =>
    new Intl.DateTimeFormat(localeOf(i18n.language), { ...options, timeZone: 'UTC' }).format(time)
  const clock = (time: number): string => format({ hour: 'numeric', ...(time % 3_600_000 === 0 ? {} : { minute: '2-digit' }) }, time)
  /** "Mon 2", the weekday first in every language. */
  const short = (time: number): string => `${shortWeekday(time, localeOf(i18n.language))} ${new Date(time).getUTCDate()}`

  const present = now === undefined ? undefined : parseLocal(now)
  const today = present === undefined ? undefined : isoDay(present)
  const columns = Array.from({ length: Math.min(Math.max(Math.trunc(count) || 1, 1), 7) }, (_, index) => {
    const time = monday + index * DAY
    return { date: isoDay(time), time, placed: placeDay(meetings, time) }
  })
  const dates = columns.map(({ date }) => date)
  const shown = [day ?? picked, today].find((date) => date !== undefined && dates.includes(date)) ?? dates[0]
  const { first, last } = visibleHours(
    columns.flatMap(({ placed }) => placed),
    startHour,
    endHour,
  )
  const lines = Array.from({ length: last - first - 1 }, (_, index) => first + index + 1)
  const from = (minutes: number): string => height(minutes - first * 60)
  const minute = present === undefined ? 0 : (present % DAY) / 60_000

  function choose(next: string): void {
    setPicked(next)
    onDayChange?.(next)
  }

  /** "10 AM to 11 AM", or only the start if the end makes no sense. A meeting over days says which. */
  function times({ start, end }: Placed<WeekMeeting>): string {
    if (end === undefined) return clock(start)
    if (end - start < DAY && isoDay(end - 1) === isoDay(start)) return t('weekCalendar.times', { start: clock(start), end: clock(end) })
    const moment = (time: number): string => `${short(time)}${comma}${clock(time)}`
    return t('weekCalendar.times', { start: moment(start), end: moment(end) })
  }

  function block(item: Placed<WeekMeeting>): ReactElement {
    const { meeting } = item
    const current = isNow(item, present)
    const roomy = item.to - item.from >= ROOM_FOR_TIME
    const look = cn(
      'flex h-full gap-2 overflow-hidden rounded-md px-2 font-body text-label font-normal no-underline',
      roomy ? 'py-1' : 'items-center',
      // The chip's fill lies on the card's: on the dark ground it is see-through, and the hour lines would show.
      current
        ? 'bg-foreground text-background'
        : 'bg-card [background-image:linear-gradient(var(--secondary-on-card),var(--secondary-on-card))] text-foreground',
    )
    const content = (
      <>
        <span aria-hidden="true" className="w-0.5 shrink-0 self-stretch bg-current" />
        <span className="min-w-0 flex-1">
          {/* Link refuses an address that is no page of the app. Then nothing is underlined either. */}
          {/* Stands where the line of the page starts, and is cut at its own end. */}
          <UntrustedText
            text={meeting.title}
            // Chromium knows `match-parent` only with its prefix.
            className="block [text-align:-webkit-match-parent] truncate leading-4 supports-[text-align:match-parent]:[text-align:match-parent] in-[a]:underline in-[a]:underline-offset-2"
          />{' '}
          <span data-slot="week-calendar-times" className={roomy ? 'block truncate text-caption' : 'sr-only'}>
            {times(item)}
            {current && `${comma}${t('weekCalendar.now')}`}
          </span>
        </span>
      </>
    )
    return (
      <li
        key={meeting.id}
        data-slot="week-calendar-meeting"
        data-now={current ? '' : undefined}
        className="absolute px-0.5 has-focus-visible:z-10"
        style={{
          top: `calc(${from(item.from)} + 1px)`,
          height: `calc(${height(item.to - item.from)} - 2px)`,
          insetInlineStart: `${(item.lane / item.lanes) * 100}%`,
          width: `${100 / item.lanes}%`,
        }}
      >
        {meeting.href === undefined ? (
          <div className={look}>{content}</div>
        ) : (
          <Link href={meeting.href} className={look}>
            {content}
          </Link>
        )}
      </li>
    )
  }

  return (
    <div data-slot="week-calendar" data-view={view} className={cn('@container min-w-0 text-foreground [--week-hour:3.25rem]', className)} {...props}>
      <ToggleGroup
        aria-label={t('weekCalendar.day')}
        value={shown === undefined ? [] : [shown]}
        // Pressing the chosen day again leaves it chosen.
        onValueChange={([next]) => next !== undefined && choose(String(next))}
        className={cn('w-full px-2 pb-4', view === 'week' && '@3xl:hidden')}
      >
        {columns.map(({ date, time }) => (
          <ToggleGroupItem key={date} value={date} className="min-w-fit flex-1 px-1">
            {short(time)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex min-w-0">
        <div aria-hidden="true" className="relative mt-10 w-16 shrink-0 font-body text-caption font-normal">
          {lines.map((line) => (
            <span key={line} className="absolute end-2 -translate-y-1/2 whitespace-nowrap" style={{ top: from(line * 60) }}>
              {clock(line * 3_600_000)}
            </span>
          ))}
        </div>
        {columns.map(({ date, time, placed }) => (
          <section
            key={date}
            data-slot="week-calendar-day"
            data-date={date}
            aria-labelledby={`${id}-${date}`}
            className={cn('min-w-0 flex-1 border-s border-border', date !== shown && (view === 'day' ? 'hidden' : 'hidden @3xl:block'))}
          >
            <div className={cn('h-10 truncate border-b border-border px-3 py-2 font-body text-label', date === today ? 'font-bold' : 'font-normal')}>
              <span aria-hidden="true">{short(time)}</span>
              <span id={`${id}-${date}`} aria-current={date === today ? 'date' : undefined} className="sr-only">
                {format({ weekday: 'long', day: 'numeric', month: 'long' }, time)}
              </span>
            </div>
            <div className="relative" style={{ height: height((last - first) * 60) }}>
              {lines.map((line) => (
                <div key={line} aria-hidden="true" className="absolute inset-x-0 border-t border-border-quiet" style={{ top: from(line * 60) }} />
              ))}
              {date === today && minute >= first * 60 && minute < last * 60 && (
                // Behind the meetings, so it never crosses a title. The dot stands on the edge of the day.
                <div
                  aria-hidden="true"
                  data-slot="week-calendar-now"
                  className="absolute inset-x-0 h-0.5 -translate-y-1/2 bg-foreground"
                  style={{ top: from(minute) }}
                >
                  <span className="absolute top-1/2 start-0 size-2 translate-x-[calc(-50%*var(--along,1))] -translate-y-1/2 rounded-full bg-foreground" />
                </div>
              )}
              {placed.length === 0 ? (
                <p className="relative p-3 font-body text-label font-normal">{t('weekCalendar.empty')}</p>
              ) : (
                <ul className="list-none">{placed.map(block)}</ul>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
