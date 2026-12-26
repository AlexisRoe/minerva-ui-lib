import { DateTimePicker } from 'minerva-ui-lib/components/date-time-picker'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  parameters: { layout: 'padded', grounds: ['paper', 'night'] },
})

const TODAY = '2026-10-14'
const changed = fn()

/** A date and a time. The time zone stands below, and in the value: `2026-10-20T14:30:00+02:00[Europe/Berlin]`. */
export const Default = meta.story({
  name: 'A date and a time',
  render: () => (
    <div className="max-w-md">
      <DateTimePicker aria-label="Start of the campaign" timeZone="Europe/Berlin" today={TODAY} onValueChange={changed} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    changed.mockClear()
    await expect(canvas.getByText('Time zone: Central European Time (Europe/Berlin)')).toBeVisible()
    // The date with the keyboard alone, the time by typing.
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Wednesday, October 14, 2026, today' })).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{Enter}')
    await expect(changed).toHaveBeenLastCalledWith(null, { problem: 'noTime' })
    await waitFor(() => expect(canvas.getByRole('button', { name: /October 15/ })).toHaveFocus())
    await userEvent.tab()
    const time = canvas.getByRole('textbox', { name: 'Time' })
    await expect(time).toHaveFocus()
    await userEvent.type(time, '14:30')
    await expect(changed).toHaveBeenLastCalledWith('2026-10-15T14:30:00+02:00[Europe/Berlin]', { problem: null })
    await userEvent.tab()
    await expect(time).toHaveValue('2:30 PM')
    await expect(canvas.getByText(/GMT\+2/)).toBeVisible()
  },
})

/** When the clocks go back, an hour comes twice. People choose which one they mean. */
export const Twice = meta.story({
  name: 'An hour that comes twice',
  render: () => (
    <div className="max-w-md">
      <DateTimePicker
        aria-label="Start of the campaign"
        timeZone="Europe/Berlin"
        today={TODAY}
        defaultValue="2026-10-25T02:30:00+02:00[Europe/Berlin]"
        onValueChange={changed}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const second = canvas.getByRole('button', { name: 'The second, GMT+1' })
    await expect(canvas.getByRole('button', { name: 'The first, GMT+2' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(second)
    await expect(changed).toHaveBeenLastCalledWith('2026-10-25T02:30:00+01:00[Europe/Berlin]', { problem: null })
    await expect(second).toHaveAttribute('aria-pressed', 'true')
  },
})

/** When the clocks go forward, an hour is left out. A time in it is explained. */
export const Skipped = meta.story({
  name: 'An hour that does not exist',
  globals: { language: 'de' },
  render: () => (
    <div className="max-w-md">
      <DateTimePicker aria-label="Beginn der Kampagne" timeZone="Europe/Berlin" today={TODAY} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('textbox', { name: 'Datum' }), '29.03.2026')
    const time = canvas.getByRole('textbox', { name: 'Uhrzeit' })
    await userEvent.type(time, '02:30')
    await userEvent.tab()
    await expect(await canvas.findByText(/02:30 gibt es an diesem Tag nicht/)).toBeVisible()
    await expect(time).toHaveValue('02:30')
  },
})

/** The same in the dark mode. */
export const Dark = Twice.extend({
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Time' })).toHaveValue('2:30 AM')
  },
})
