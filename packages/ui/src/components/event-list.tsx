import { type ComponentProps, type ReactElement, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useNow } from '../hooks/use-now.ts'
import { cn } from '../lib/cn.ts'
import { addDays, dayTime, todayIn } from '../lib/dates.ts'
import { commaOf, localeOf } from '../lib/locale.ts'
import { readZoned } from '../lib/zoned.ts'
import { UntrustedText } from '../security/untrusted-text.tsx'
import { Badge } from './badge.tsx'
import { Heading, type HeadingLevel } from './heading.tsx'
import { Text } from './text.tsx'

/*
 * shadcn has no list of events. Names and actions may come from a mail server or another system, so
 * every text goes through UntrustedText, and the component takes strings instead of children.
 * "Today" and "Yesterday" come from Intl, so no language needs words of ours.
 */

/** How often it looks whether a new day has begun, in milliseconds. */
const EVERY_MINUTE = 60_000

/** One thing that happened. */
export interface EventListEvent {
  /** Tells the events apart, such as the number of the entry. */
  id: string
  /** When, with its distance to UTC: `2026-12-23T10:44:00Z`. An event without a moment that can be read stands at the end. */
  at: string
  /** Who did it, in bold before `what`: a person, or "Minerva". May come from outside. */
  who?: string | undefined
  /** What happened, as the rest of the sentence: "moved 20 emails to quarantine". May come from outside. */
  what: string
  /** A second line, such as the reason, or the value before and now. May come from outside. */
  detail?: string | undefined
  /** One or two words that make it easy to find, such as "Name seen". Your own words, never text from outside. */
  badge?: string | undefined
}

/** Every prop of `<div>`, except `children`, and these. */
export type EventListProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** What happened, in any order. The newest stands first. Without any, nothing is shown. */
  events: readonly EventListEvent[]
  /**
   * The level of the days in the outline of the page, one below the heading above the list.
   * @default 2
   */
  level?: HeadingLevel | undefined
  /** Whose clocks count, such as `UTC` or `Europe/Berlin`. Left out, those of the device. If you set it, say so on the page. */
  timeZone?: string | undefined
  /** The day to call "Today", as `2026-12-23`. Left out, it is the day by the clock. For pages drawn on a server, and for tests. */
  today?: string | undefined
}

interface Day {
  /** `null` for events without a moment. */
  day: string | null
  events: { event: EventListEvent; moment: number | undefined }[]
}

/** The newest day first, and in it the newest event. */
function byDay(events: readonly EventListEvent[], timeZone: string | undefined): Day[] {
  const read = events.map((event) => {
    const moment = readZoned(event.at)
    if (moment === undefined && process.env.NODE_ENV !== 'production') {
      console.error(`EventList: "${event.at}" is not a moment. Write it as "2026-12-23T10:44:00Z".`)
    }
    return { event, moment }
  })
  read.sort((a, b) => (b.moment ?? Number.NEGATIVE_INFINITY) - (a.moment ?? Number.NEGATIVE_INFINITY) || 0)
  const days: Day[] = []
  for (const entry of read) {
    const day = entry.moment === undefined ? null : todayIn(timeZone, entry.moment)
    const last = days.at(-1)
    if (last?.day === day) last.events.push(entry)
    else days.push({ day, events: [entry] })
  }
  return days
}

/** "Today, December 23", or with the year if it is another one. */
function nameOf(day: string, today: string, language: string): string {
  const year = day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric'
  const date = new Intl.DateTimeFormat(language, { calendar: 'gregory', day: 'numeric', month: 'long', year, timeZone: 'UTC' }).format(dayTime(day))
  const distance = day === today ? 0 : day === addDays(today, -1) ? -1 : undefined
  if (distance === undefined) return date
  const near = new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(distance, 'day')
  return `${near.charAt(0).toLocaleUpperCase(language)}${near.slice(1)}${commaOf(language)}${date}`
}

/**
 * What happened, with the newest first and a heading for each day. For a log, or the history of one thing.
 * @renders `<div>` with an `<ol>` for each day
 */
export function EventList({ events, level = 2, timeZone, today, className, ...rest }: EventListProps): ReactElement | null {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const { i18n } = useTranslation('ui')
  const id = useId()
  const now = useNow(today === undefined ? EVERY_MINUTE : null)
  if (events.length === 0) return null
  const current = today ?? todayIn(timeZone, now)
  const clock = new Intl.DateTimeFormat(localeOf(i18n.language), { hour: 'numeric', minute: '2-digit', timeZone })
  return (
    <div data-slot="event-list" className={cn('flex w-full min-w-0 flex-col gap-8', className)} {...props}>
      {byDay(events, timeZone).map(({ day, events: entries }) => (
        <div key={day ?? 'unknown'} className="flex flex-col gap-3">
          {day !== null && (
            <Heading level={level} size={level > 2 ? 'lead' : 'title'} id={`${id}${day}`} className="break-after-avoid">
              {nameOf(day, current, localeOf(i18n.language))}
            </Heading>
          )}
          <ol aria-labelledby={day === null ? undefined : `${id}${day}`} className="flex list-none flex-col border-t border-border">
            {entries.map(({ event: { id: key, who, what, detail, badge }, moment }) => (
              <li
                key={key}
                data-slot="event-list-item"
                className="grid break-inside-avoid grid-cols-1 gap-x-6 gap-y-2 border-b border-border py-4 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]"
              >
                {moment !== undefined && (
                  <Text size="data" className="whitespace-nowrap sm:leading-6" render={<time dateTime={new Date(moment).toISOString()} />}>
                    {clock.format(moment).replace(/\s/g, ' ')}
                  </Text>
                )}
                <div className="flex min-w-0 flex-col gap-1 wrap-anywhere sm:col-start-2">
                  <Text>
                    {who !== undefined && (
                      <>
                        <strong>
                          <UntrustedText text={who} />
                        </strong>{' '}
                      </>
                    )}
                    <UntrustedText text={what} />
                  </Text>
                  {detail !== undefined && (
                    <Text size="label">
                      <UntrustedText text={detail} />
                    </Text>
                  )}
                </div>
                {badge !== undefined && (
                  <div>
                    <Badge variant="outline">{badge}</Badge>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}
