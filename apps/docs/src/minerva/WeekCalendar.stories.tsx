import { Button } from 'minerva-ui-lib/components/button'
import { WeekCalendar, type WeekCalendarProps } from 'minerva-ui-lib/minerva/week-calendar'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/WeekCalendar',
  component: WeekCalendar,
  parameters: { grounds: ['paper', 'night'] },
})

const at = (day: number, start: string, end: string) => ({ start: `2026-11-0${day}T${start}`, end: `2026-11-0${day}T${end}` })

const meetings: WeekCalendarProps['meetings'] = [
  { id: 'standup', title: 'Standup', ...at(2, '09:00', '09:30') },
  { id: 'review', title: 'Design review', href: '/meetings/review', ...at(2, '10:00', '11:00') },
  { id: 'lunch', title: 'Lunch with Lena', ...at(2, '12:30', '13:30') },
  { id: 'call', title: 'Discovery call', href: '/meetings/call', ...at(3, '11:00', '12:00') },
  { id: 'planning', title: 'Roadmap planning', ...at(4, '10:30', '12:00') },
  { id: 'retro', title: 'Retro', ...at(6, '15:00', '16:00') },
]

const Week = (props: Partial<WeekCalendarProps>) => (
  <div className="p-4">
    <div className="rounded-xl bg-card py-4 text-card-foreground">
      <WeekCalendar weekStart="2026-11-02" now="2026-11-02T10:20" startHour={9} endHour={17} meetings={meetings} {...props} />
    </div>
  </div>
)

const wide = { value: 'w1280', isRotated: false }
const phone = { value: 'w320', isRotated: false }

/** The meeting whose title this is. */
const meeting = (root: HTMLElement, title: string): HTMLElement => {
  const item = within(root).getByText(title).closest<HTMLElement>('[data-slot="week-calendar-meeting"]')
  if (!item) throw new Error(`No meeting "${title}".`)
  return item
}

/** For someone who wants to see how full their week is. `now` marks today and the meeting that is going on. */
export const OnPaper = meta.story({
  name: 'A week on Paper',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card py-4 text-card-foreground">
        <WeekCalendar weekStart="2026-11-02" now="2026-11-02T10:20" startHour={9} endHour={17} meetings={meetings} />
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('region')).toHaveLength(5)
    await expect(within(canvas.getByRole('region', { name: 'Monday, November 2' })).getAllByRole('listitem')).toHaveLength(3)
    await expect(within(canvas.getByRole('region', { name: 'Thursday, November 5' })).getByText('No meetings')).toBeVisible()
    await expect(canvas.queryByRole('group', { name: 'Day' })).toBeNull()

    const current = meeting(canvasElement, 'Design review')
    await expect(current).toHaveTextContent(/10.AM to 11.AM, now/)
    await expectMeasures(current.firstElementChild, { fill: '#000000', ink: '#FFFFFF', radius: '0px', padding: '4px 8px', type: '14px / 400 / 20px / normal' })
    await expect(meeting(canvasElement, 'Standup')).toHaveTextContent(/9.AM to 9:30.AM/)
    // An hour is 52px. The line stands at 10:20, and half an hour is no smaller than a 24px target.
    const grid = slot(canvasElement, 'week-calendar-day')?.getBoundingClientRect()
    const line = slot(canvasElement, 'week-calendar-now')?.getBoundingClientRect()
    await expect((line?.top ?? 0) + 1 - (grid?.top ?? 0) - 40).toBeCloseTo(52 * (1 + 20 / 60), 0)
    await expect(meeting(canvasElement, 'Standup').getBoundingClientRect().height).toBe(24)

    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: /^Design review/ })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: /^Discovery call/ })).toHaveFocus()
    canvas.getByRole('link', { name: /^Discovery call/ }).blur()
  },
})

/** For a day view that people can choose, at every width. The buttons above it lead to the other days. */
export const DayView = meta.story({
  name: 'One day',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card py-4 text-card-foreground">
        <WeekCalendar view="day" defaultDay="2026-11-04" weekStart="2026-11-02" startHour={9} endHour={17} meetings={meetings} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('region').map((day) => day.dataset.date)).toEqual(['2026-11-04'])
    await userEvent.click(canvas.getByRole('button', { name: 'Tue 3' }))
    await expect(canvas.getByRole('region', { name: 'Tuesday, November 3' })).toBeVisible()
  },
})

/** For teams that also work at the weekend. */
export const SevenDays = meta.story({
  name: 'Seven days',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card py-4 text-card-foreground">
        <WeekCalendar days={7} weekStart="2026-11-02" startHour={9} endHour={17} meetings={meetings} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('region')).toHaveLength(7)
    await expect(canvas.getByRole('region', { name: 'Sunday, November 8' })).toBeVisible()
  },
})

/** To go through the weeks. The buttons are yours, and they change `weekStart`. */
export const WithToolbar = meta.story({
  name: 'With a toolbar',
  globals: { ground: 'paper', viewport: wide },
  render: function Weeks() {
    const weeks = ['2026-10-26', '2026-11-02', '2026-11-09']
    const [index, setIndex] = useState(1)
    return (
      <div className="flex flex-col gap-4 p-4">
        <div className="flex gap-2">
          <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            Previous week
          </Button>
          <Button variant="secondary" disabled={index === weeks.length - 1} onClick={() => setIndex(index + 1)}>
            Next week
          </Button>
        </div>
        <div className="rounded-xl bg-card py-4 text-card-foreground">
          <WeekCalendar weekStart={weeks[index] ?? '2026-11-02'} startHour={9} endHour={17} meetings={meetings} />
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next week' }))
    await expect(canvas.getByRole('region', { name: 'Monday, November 9' })).toBeVisible()
    await expect(canvas.getAllByText('No meetings')).toHaveLength(5)
  },
})

/** What happens to unusual meetings: some at the same time, one after the last hour, one without an end, and one past midnight. */
export const Overlap = meta.story({
  name: 'Unusual meetings',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card py-4 text-card-foreground">
        <WeekCalendar
          weekStart="2026-11-02"
          startHour={9}
          endHour={17}
          now="2026-11-03T14:00"
          meetings={[
            { id: 'a', title: 'Workshop', ...at(2, '10:00', '12:00') },
            { id: 'b', title: 'First call', ...at(2, '10:30', '11:00') },
            { id: 'c', title: 'Second call', ...at(2, '11:00', '11:30') },
            { id: 'd', title: 'Alone', ...at(2, '13:00', '14:00') },
            { id: 'e', title: 'Dinner', ...at(4, '19:00', '20:30') },
            { id: 'f', title: 'No end', start: '2026-11-05T10:00', end: 'later' },
            { id: 'g', title: 'Release', start: '2026-11-05T23:00', end: '2026-11-06T01:00' },
          ]}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = (title: string): DOMRect => meeting(canvasElement, title).getBoundingClientRect()
    await expect(box('First call').left).toBeCloseTo(box('Workshop').right, 0)
    await expect(box('Second call').left).toBe(box('First call').left)
    await expect(box('Alone').width).toBeCloseTo(2 * box('Workshop').width, 0)
    // The grid grew for them, down to midnight and up from it.
    await expect(box('Dinner').bottom).toBeLessThan(slot(canvasElement, 'week-calendar-day')?.getBoundingClientRect().bottom ?? 0)
    await expect(meeting(canvasElement, 'No end').querySelector('[data-slot="week-calendar-times"]')?.textContent).toMatch(/^10.AM$/)
    const release = within(canvasElement).getAllByText('Release')
    await expect(release).toHaveLength(2)
    await expect(release[0]?.closest('li')).toHaveTextContent(/Thu 5, 11.PM to Fri 6, 1.AM/)
  },
})

const attack = '<img src=x onerror=alert(1)>'

/** What an attack in an invitation looks like. The title stays text, and an address that is no page of the app makes no link. */
export const Untrusted = meta.story({
  name: 'Hostile title',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card py-4 text-card-foreground">
        <WeekCalendar
          weekStart="2026-11-02"
          now="2026-11-02T10:20"
          startHour={9}
          endHour={17}
          meetings={[
            { id: 'a', title: attack, ...at(2, '10:00', '11:00') },
            { id: 'b', title: 'Pay\u202Etxt.exe', ...at(3, '10:00', '11:00') },
            { id: 'c', title: 'Join now', href: 'data:text/html,x', ...at(4, '10:00', '11:00') },
            { id: 'd', title: 'A'.repeat(400), ...at(5, '10:00', '11:00') },
          ]}
        />
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(attack)).toBeVisible()
    await expect(canvasElement.querySelector('img')).toBeNull()
    await expect(canvas.queryAllByRole('link')).toHaveLength(0)
    await expect(getComputedStyle(canvas.getByText('Join now').parentElement ?? document.body).textDecorationLine).toBe('none')
    await expect(canvasElement.textContent).not.toContain('\u202E')
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(1280)
  },
})

/** The same week on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'A week on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('region')).toHaveLength(5)
  },
})

const changed = fn()

export const Narrow = meta.story({
  name: 'At 320px',
  tags: ['test-only'],
  globals: { ground: 'paper', viewport: phone },
  render: () => <Week onDayChange={changed} days={7} />,
  play: async ({ canvas }) => {
    changed.mockClear()
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
    // Today, because nothing else was asked for.
    await expect(canvas.getAllByRole('region').map((day) => day.dataset.date)).toEqual(['2026-11-02'])
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Mon 2' })).toHaveFocus()
    // Pressing the chosen day leaves it chosen.
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Mon 2' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('region', { name: 'Tuesday, November 3' })).toBeVisible()
    await expect(changed.mock.calls).toEqual([['2026-11-03']])
  },
})

/** Beside a panel the calendar is narrow while the window is wide. */
export const OneDay = meta.story({
  name: 'One day, asked for and in a narrow place',
  tags: ['test-only'],
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="flex flex-col">
      <Week view="day" defaultDay="2026-11-04" />
      <div className="w-96">
        <Week defaultDay="2026-11-06" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('region').map((day) => day.dataset.date)).toEqual(['2026-11-04', '2026-11-06'])
  },
})
