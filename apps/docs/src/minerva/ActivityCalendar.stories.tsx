import { Card, CardContent } from 'minerva-ui-lib/components/card'
import { ActivityCalendar } from 'minerva-ui-lib/minerva/activity-calendar'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows, expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/ActivityCalendar',
  component: ActivityCalendar,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** Reports of the whole team, for the days that have any. */
const totals = { '2026-12-01': 2, '2026-12-03': 4, '2026-12-08': 1, '2026-12-10': 3, '2026-12-17': 12 }

/** For a team that wants to look closer at one day. The sentence below says what was reported on it. */
export const Selected = meta.story({
  name: 'Choose a day',
  render: function ReportsPerDay() {
    const [day, setDay] = useState<string | undefined>('2026-12-17')
    return (
      <Card className="w-72 sm:w-96">
        <CardContent>
          <ActivityCalendar month="2026-12" totals={totals} selected={day} onSelectedChange={setDay} />
        </CardContent>
      </Card>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const cell = { padding: '4px', radius: '0px', type: '14px / 700 / 16px / normal', ink: '#000000' }
    await expectMeasures(canvas.getByRole('button', { name: 'December 2: no reports' }), { ...cell, fill: 'transparent' })
    await expectMeasures(canvas.getByRole('button', { name: 'December 8: 1 report' }), { ...cell, fill: '#D9D9D9' })
    await expectMeasures(canvas.getByRole('button', { name: 'December 17: 12 reports' }), { ...cell, fill: '#000000', ink: '#FFFFFF' })
    const weekdays = canvasElement.querySelectorAll('[data-slot="activity-weekday"]')
    await expectMeasures(weekdays[0] ?? null, { ink: '#555555' })
    await expectMeasures(weekdays[6] ?? null, { ink: '#555555' })
  },
})

/** For a summary or a report, where there is nothing to choose. Leave out `onSelectedChange`. */
export const ReadOnly = meta.story({
  name: 'Only shown',
  render: () => (
    <Card className="w-72 sm:w-96">
      <CardContent>
        <ActivityCalendar month="2026-12" totals={totals} />
      </CardContent>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryAllByRole('button')).toHaveLength(0)
    await expect(canvas.getByText('December 3: 4 reports')).toBeInTheDocument()
    await expect(slot(canvasElement, 'activity-day-cell')?.tagName).toBe('SPAN')
  },
})

/** For readers whose week begins on Sunday. */
export const SundayFirst = meta.story({
  name: 'Weeks from Sunday',
  render: function SundayCalendar() {
    const [day, setDay] = useState<string>()
    return (
      <Card className="w-72 sm:w-96">
        <CardContent>
          <ActivityCalendar month="2026-12" totals={totals} selected={day} onSelectedChange={setDay} weekStartsOn={0} />
        </CardContent>
      </Card>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('columnheader')[0]).toHaveTextContent('Sunday')
    // December 2026 starts on a Tuesday, so with Sunday first it stands in the third column.
    const first = canvasElement.querySelector('[data-date="2026-12-01"]')?.closest('td')
    await expect(first?.previousElementSibling).toHaveAttribute('colspan', '2')
  },
})

/** One Tab stop. The arrows move by a day or a week, and stop at the ends of the month. */
export const Keyboard = meta.story({
  name: 'Keyboard',
  tags: ['test-only'],
  render: function KeyboardCalendar() {
    const [day, setDay] = useState<string>()
    return (
      <Card className="w-72 sm:w-96">
        <CardContent>
          <ActivityCalendar month="2026-12" totals={totals} selected={day} onSelectedChange={setDay} />
        </CardContent>
      </Card>
    )
  },
  play: async ({ canvas, globals }) => {
    const { next, previous } = arrows(globals)
    await expect(canvas.getByRole('status')).toHaveTextContent('This month: 22 reports')
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'December 1: 2 reports' })).toHaveFocus()
    await userEvent.keyboard(previous)
    await expect(canvas.getByRole('button', { name: 'December 1: 2 reports' })).toHaveFocus()
    await userEvent.keyboard(`{ArrowDown}${next}${next}`)
    const tenth = canvas.getByRole('button', { name: 'December 10: 3 reports' })
    await expect(tenth).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(tenth).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByRole('status')).toHaveTextContent('December 10: 3 reports')
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
})

/** The same on a page from right to left: the arrow keys go where they point. */
export const KeyboardRightToLeft = Keyboard.extend({ name: 'Keyboard, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
