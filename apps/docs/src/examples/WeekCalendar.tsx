/* A week of meetings. shadcn has no such component; this is a CSS grid and a little arithmetic. */
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { ChevronLeftIcon, ChevronRightIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, type ReactNode, useState } from 'react'

interface Meeting {
  title: string
  /** Hours of the day: 10.5 is half past ten. */
  from: number
  to: number
}

const FIRST = 9
const LAST = 17
const HOUR = 2.75 // rem, 44px
const DAY = 86_400_000
const hours = Array.from({ length: LAST - FIRST - 1 }, (_, index) => FIRST + 1 + index)
const top = (hour: number): string => `${(hour - FIRST) * HOUR}rem`
const standup: Meeting = { title: 'Standup', from: 9, to: 9.5 }

/** The week of 2 November 2026, Monday to Friday. Invented. */
const meetings: readonly (readonly Meeting[])[] = [
  [standup, { title: 'Design review', from: 10, to: 11 }, { title: 'Lunch with Lena', from: 12.5, to: 13.5 }, { title: 'Weekly sync', from: 15, to: 15.5 }],
  [standup, { title: 'Discovery call: Acme', from: 11, to: 12 }, { title: 'Hiring panel', from: 14, to: 15 }],
  [standup, { title: 'Roadmap planning', from: 10.5, to: 12 }, { title: '1:1 with Sam', from: 16, to: 16.5 }],
  [standup, { title: 'Launch review', from: 12, to: 13 }, { title: 'Customer call: Northwind', from: 14.5, to: 15.5 }],
  [
    { title: 'Demo day', from: 10, to: 11 },
    { title: 'Retro', from: 15, to: 16 },
  ],
]
const monday = Date.UTC(2026, 10, 2)

const format = (options: Intl.DateTimeFormatOptions, time: number): string => new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' }).format(time)
const clock = (hour: number): string => format({ hour: 'numeric', ...(hour % 1 === 0 ? {} : { minute: '2-digit' }) }, hour * 3_600_000)

/** "Mon 2", the weekday first. */
const short = (time: number): string => `${format({ weekday: 'short' }, time)} ${format({ day: 'numeric' }, time)}`

const ranges = [
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
]

export function WeekCalendar({ actions }: { actions?: ReactNode }): ReactElement {
  const [week, setWeek] = useState(0)
  const [day, setDay] = useState(0)
  const [range, setRange] = useState<string | null>('week')
  const start = monday + week * 7 * DAY
  const days = Array.from({ length: 5 }, (_, index) => ({ index, time: start + index * DAY, meetings: week === 0 ? (meetings[index] ?? []) : [] }))
  // One day at a time where five have no room, or when somebody asks for it.
  const single = range === 'day'
  const shown = (index: number): string => (index === day ? '' : single ? 'hidden' : 'max-lg:hidden')

  return (
    <section aria-labelledby="month" className="flex min-w-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 p-4">
        <Button
          variant="secondary"
          onClick={() => {
            setWeek(0)
            setDay(0)
          }}
        >
          Today
        </Button>
        <IconButton aria-label="Previous week" onClick={() => setWeek(week - 1)}>
          <ChevronLeftIcon />
        </IconButton>
        <IconButton aria-label="Next week" onClick={() => setWeek(week + 1)}>
          <ChevronRightIcon />
        </IconButton>
        <Heading level={1} size="title" id="month" className="mr-auto">
          {format({ month: 'long', year: 'numeric' }, start)}
        </Heading>
        <Select items={ranges} value={range} onValueChange={setRange}>
          <SelectTrigger aria-label="Show" className="w-28 max-lg:hidden">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ranges.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {actions}
      </div>
      <ToggleGroup
        aria-label="Day"
        value={[String(day)]}
        onValueChange={([next]) => next !== undefined && setDay(Number(next))}
        className={`w-full flex-nowrap gap-1 px-4 pb-4 *:min-w-0 *:flex-1 *:px-1 ${single ? '' : 'lg:hidden'}`}
      >
        {days.map(({ index, time }) => (
          <ToggleGroupItem key={index} value={String(index)}>
            {short(time)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex min-w-0">
        <div aria-hidden="true" className="relative w-16 shrink-0 font-body text-caption font-light" style={{ marginTop: '2.5rem' }}>
          {hours.map((hour) => (
            <span key={hour} className="absolute right-2 -translate-y-1/2" style={{ top: top(hour) }}>
              {clock(hour)}
            </span>
          ))}
        </div>
        {days.map(({ index, time, meetings: planned }) => (
          <section key={index} aria-labelledby={`day-${index}`} className={`min-w-0 flex-1 border-l border-border ${shown(index)}`}>
            <h2
              id={`day-${index}`}
              className={`h-10 border-b border-border px-3 py-2 font-interface text-label ${week === 0 && index === 0 ? 'font-semibold' : 'font-light'}`}
            >
              <span aria-hidden="true">{short(time)}</span>
              <span className="sr-only">{format({ weekday: 'long', day: 'numeric', month: 'long' }, time)}</span>
            </h2>
            <div className="relative" style={{ height: top(LAST) }}>
              {hours.map((hour) => (
                <div key={hour} aria-hidden="true" className="absolute inset-x-0 border-t border-border" style={{ top: top(hour) }} />
              ))}
              {planned.length === 0 && <p className="p-3 font-body text-label font-light">No meetings</p>}
              <ul className="list-none">
                {planned.map(({ title, from, to }) => {
                  const now = week === 0 && index === 0 && from === 10
                  const long = to - from >= 1
                  return (
                    <li
                      key={from}
                      className={`absolute inset-x-1 flex gap-2 overflow-hidden rounded-md px-2 font-body text-label font-light ${long ? 'py-1.5' : 'items-center'} ${now ? 'bg-foreground text-background' : 'bg-(--secondary-on-card) text-foreground'}`}
                      style={{ top: `calc(${top(from)} + 1px)`, height: `calc(${(to - from) * HOUR}rem - 2px)` }}
                    >
                      <span aria-hidden="true" className="w-0.5 shrink-0 self-stretch rounded-full bg-current" />
                      <span className="min-w-0">
                        <span className="block truncate leading-4" title={title}>
                          {title}
                        </span>
                        <span className={long ? 'block truncate text-caption' : 'sr-only'}>
                          {clock(from)} to {clock(to)}
                          {now && ', now'}
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
