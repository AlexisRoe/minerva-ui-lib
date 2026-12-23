/* The library's WeekCalendar with the toolbar an app would put above it. */
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { ChevronLeftIcon, ChevronRightIcon } from 'minerva-ui-lib/icons'
import { WeekCalendar as WeekGrid, type WeekMeeting } from 'minerva-ui-lib/minerva/week-calendar'
import { type ReactElement, type ReactNode, useState } from 'react'

const DAY = 86_400_000
const monday = Date.UTC(2026, 10, 2)
const iso = (time: number): string => new Date(time).toISOString().slice(0, 10)

/** The week of 2 November 2026: title, day, start, end. Invented. */
const planned: readonly [string, number, string, string][] = [
  ...[2, 3, 4, 5].map((day): [string, number, string, string] => ['Standup', day, '09:00', '09:30']),
  ['Design review', 2, '10:00', '11:00'],
  ['Lunch with Lena', 2, '12:30', '13:30'],
  ['Weekly sync', 2, '15:00', '15:30'],
  ['Discovery call: Acme', 3, '11:00', '12:00'],
  ['Hiring panel', 3, '14:00', '15:00'],
  ['Roadmap planning', 4, '10:30', '12:00'],
  ['1:1 with Sam', 4, '16:00', '16:30'],
  ['Launch review', 5, '12:00', '13:00'],
  ['Customer call: Northwind', 5, '14:30', '15:30'],
  ['Demo day', 6, '10:00', '11:00'],
  ['Retro', 6, '15:00', '16:00'],
]
const meetings: readonly WeekMeeting[] = planned.map(([title, day, start, end]) => ({
  id: `${title}-${day}`,
  title,
  start: `2026-11-0${day}T${start}`,
  end: `2026-11-0${day}T${end}`,
}))

const views = [
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
]

export function WeekCalendar({ actions }: { actions?: ReactNode }): ReactElement {
  const [week, setWeek] = useState(0)
  const [day, setDay] = useState(0)
  const [view, setView] = useState<string | null>('week')
  const start = monday + week * 7 * DAY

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
          {new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(start)}
        </Heading>
        <Select items={views} value={view} onValueChange={setView}>
          <SelectTrigger aria-label="Show" className="w-28 max-lg:hidden">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {views.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {actions}
      </div>
      <WeekGrid
        weekStart={iso(start)}
        meetings={meetings}
        now="2026-11-02T10:20"
        startHour={9}
        endHour={17}
        view={view === 'day' ? 'day' : 'week'}
        // The same weekday, whichever week is shown.
        day={iso(start + day * DAY)}
        onDayChange={(next) => setDay(Math.round((Date.parse(next) - start) / DAY))}
      />
    </section>
  )
}
