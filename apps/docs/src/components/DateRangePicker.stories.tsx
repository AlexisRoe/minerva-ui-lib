import { Button } from 'minerva-ui-lib/components/button'
import { type DatePeriod, DateRangePicker, type DateRangeProblem } from 'minerva-ui-lib/components/date-range-picker'
import { type ReactElement, useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { atWidth } from '../views/frame.tsx'

const meta = preview.meta({
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  parameters: { layout: 'padded', grounds: ['light', 'dark'] },
})

const TODAY = '2026-10-14'
const changed = fn()

/** A period for a report. Each field has a button that opens the calendar for its day. */
export const Default = meta.story({
  name: 'A period',
  render: () => (
    <div className="max-w-lg">
      <DateRangePicker aria-label="Period of the report" today={TODAY} onValueChange={changed} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    changed.mockClear()
    const [first, last] = [canvas.getByRole('textbox', { name: 'First day' }), canvas.getByRole('textbox', { name: 'Last day' })]
    // By typing.
    await userEvent.type(first, '10/01/2026')
    await userEvent.type(last, '10/09/2026')
    await expect(changed).toHaveBeenLastCalledWith({ start: '2026-10-01', end: '2026-10-09' }, { problem: null })
    // With the keyboard alone.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Choose the last day' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Thursday, October 1, 2026, first day' })).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect(changed).toHaveBeenLastCalledWith({ start: '2026-10-01', end: '2026-10-08' }, { problem: null })
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Choose the last day' })).toHaveFocus())
    // With the mouse.
    await userEvent.click(canvas.getByRole('button', { name: 'Choose the first day' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Monday, October 12, 2026' }))
    await expect(screen.getByText('Choose the last day')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Friday, October 16, 2026' }))
    await expect(first).toHaveValue('10/12/2026')
    await expect(last).toHaveValue('10/16/2026')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** The calendar with the quick choices. The chosen one is marked. */
export const Open = meta.story({
  render: () => (
    <div className="h-120 max-w-lg">
      <DateRangePicker aria-label="Period of the report" today={TODAY} defaultValue={{ start: '2026-10-08', end: '2026-10-14' }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Choose the first day' }))
    const panel = within(await screen.findByRole('dialog', { name: 'Choose a period' }))
    await expect(panel.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true')
    await expect(panel.getByRole('button', { name: 'Last 30 days' })).toHaveAttribute('aria-pressed', 'false')
  },
})

/** Your own quick choices. A function gets today. A choice outside the limits is left out. */
export const OwnChoices = meta.story({
  name: 'Your own quick choices',
  render: () => (
    <div className="max-w-lg">
      <DateRangePicker
        aria-label="Period of the export"
        today={TODAY}
        max={TODAY}
        presets={[
          { label: 'This year', period: (today) => ({ start: `${today.slice(0, 4)}-01-01`, end: today }) },
          { label: 'Third quarter', period: { start: '2026-07-01', end: '2026-09-30' } },
          { label: 'Fourth quarter', period: { start: '2026-10-01', end: '2026-12-31' } },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Choose the first day' }))
    await userEvent.click(await screen.findByRole('button', { name: 'This year' }))
    await expect(canvas.getByRole('textbox', { name: 'First day' })).toHaveValue('01/01/2026')
    await expect(canvas.getByRole('textbox', { name: 'Last day' })).toHaveValue('10/14/2026')
    await expect(screen.queryByRole('button', { name: 'Fourth quarter' })).toBeNull()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** A last day before the first is explained. Nothing is swapped. */
export const WrongOrder = meta.story({
  name: 'The wrong order',
  globals: { language: 'de' },
  render: () => (
    <div className="max-w-lg">
      <DateRangePicker aria-label="Zeitraum des Berichts" today={TODAY} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('textbox', { name: 'Erster Tag' }), '31.10.2026')
    const last = canvas.getByRole('textbox', { name: 'Letzter Tag' })
    await userEvent.type(last, '1.10.2026')
    await userEvent.tab()
    await expect(await canvas.findByText(/Der letzte Tag liegt vor dem ersten/)).toBeVisible()
    await expect(last).toHaveValue('1.10.2026')
  },
})

function Report(): ReactElement {
  const [period, setPeriod] = useState<DatePeriod>({ start: null, end: null })
  const [problem, setProblem] = useState<DateRangeProblem | null>(null)
  const [error, setError] = useState<string>()
  return (
    <form
      noValidate
      className="flex max-w-lg flex-col items-start gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        // The field explains its own problem.
        if (problem === null && (period.start === null || period.end === null)) setError('Choose both days.')
      }}
    >
      <DateRangePicker
        aria-label="Period of the report"
        today={TODAY}
        value={period}
        error={error}
        onValueChange={(next, details) => {
          setPeriod(next)
          setProblem(details.problem)
          setError(undefined)
        }}
      />
      <Button type="submit">Create report</Button>
    </form>
  )
}

/** In a form. `error` shows what your app or the server found wrong. */
export const InAForm = meta.story({
  name: 'In a form',
  render: () => <Report />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Create report' }))
    await expect(await canvas.findByText(/Choose both days/)).toBeVisible()
    const first = canvas.getByRole('textbox', { name: 'First day' })
    await expect(first).toHaveAccessibleDescription(/Choose both days/)
    await userEvent.type(first, '1')
    await expect(canvas.queryByText(/Choose both days/)).toBeNull()
    await userEvent.clear(first)
    await userEvent.click(canvas.getByRole('button', { name: 'Create report' }))
  },
})

/** On a phone: one month, in a drawer. */
export const Phone = meta.story({
  name: 'On a phone',
  globals: atWidth.narrow,
  render: () => <DateRangePicker aria-label="Period of the report" today={TODAY} defaultValue={{ start: '2026-10-06', end: '2026-10-16' }} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Choose the first day' }))
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose a period' })).toBeVisible())
  },
})

/** The open calendar in the dark mode. */
export const Dark = Open.extend({ globals: { ground: 'dark' } })

/** The same on a page from right to left. */
export const RightToLeft = Open.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
