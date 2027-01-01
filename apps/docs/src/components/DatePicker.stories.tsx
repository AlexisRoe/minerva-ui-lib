import { DatePicker } from 'minerva-ui-lib/components/date-picker'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { type ReactElement, useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { atWidth } from '../views/frame.tsx'

const meta = preview.meta({
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

const TODAY = '2026-10-14'
const changed = fn()

/** One date. People type it, or choose it in the calendar. The text follows the language, and your app gets `2026-10-01`. */
export const Default = meta.story({
  name: 'A date',
  render: () => (
    <div className="w-72">
      <Field name="firstDay">
        <FieldLabel>First day</FieldLabel>
        <DatePicker defaultValue="2026-10-01" today={TODAY} onValueChange={changed} />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    changed.mockClear()
    const input = canvas.getByRole('textbox', { name: 'First day' })
    await expect(input).toHaveValue('10/01/2026')
    // By typing.
    await userEvent.clear(input)
    await userEvent.type(input, '10/9/2026')
    await expect(changed).toHaveBeenLastCalledWith('2026-10-09', { problem: null })
    // With the keyboard alone.
    await userEvent.tab()
    await expect(input).toHaveValue('10/09/2026')
    const button = canvas.getByRole('button', { name: 'Change the date, Friday, October 9, 2026' })
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Friday, October 9, 2026' })).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect(changed).toHaveBeenLastCalledWith('2026-10-16', { problem: null })
    await waitFor(() => expect(canvas.getByRole('button', { name: /October 16/ })).toHaveFocus())
    // With the mouse.
    await userEvent.click(canvas.getByRole('button', { name: /October 16/ }))
    await userEvent.click(await screen.findByRole('button', { name: 'Thursday, October 1, 2026' }))
    await expect(input).toHaveValue('10/01/2026')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** Escape closes the calendar, gives the focus back to the button and changes nothing. */
export const Open = meta.story({
  name: 'Open',
  render: () => (
    <div className="h-120 w-72">
      <Field>
        <FieldLabel>First day</FieldLabel>
        <DatePicker defaultValue="2026-10-20" today={TODAY} onValueChange={changed} />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    changed.mockClear()
    const button = canvas.getByRole('button', { name: /Change the date/ })
    await userEvent.click(button)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tuesday, October 20, 2026' })).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(button).toHaveFocus())
    await expect(changed).not.toHaveBeenCalled()
    // Left open, so that the page shows it.
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeVisible())
  },
})

/** A date that does not exist, or that breaks a limit, is explained when focus leaves. The text stays as it was typed. */
export const Impossible = meta.story({
  name: 'A wrong date',
  globals: { language: 'de' },
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Erster Tag</FieldLabel>
        <DatePicker min="2026-02-01" max="2026-12-31" today={TODAY} onValueChange={changed} />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'Erster Tag' })
    await expect(input).toHaveAttribute('placeholder', 'TT.MM.JJJJ')
    for (const [text, problem, words] of [
      ['01.01.2026', 'early', /Wähle 1. Februar 2026 oder einen späteren Tag/],
      ['10/01/2026', 'format', /Schreibe das Datum als TT.MM.JJJJ/],
      ['31.02.2026', 'impossible', /Februar 2026 hat nur 28 Tage/],
    ] as const) {
      await userEvent.clear(input)
      await userEvent.type(input, text)
      await expect(input).not.toHaveAttribute('aria-invalid', 'true')
      await expect(changed).toHaveBeenLastCalledWith(null, { problem })
      await userEvent.tab()
      await expect(await canvas.findByText(words)).toBeVisible()
      await expect(input).toHaveValue(text)
      await expect(input).toHaveAttribute('aria-invalid', 'true')
      await expect(input).toHaveAccessibleDescription(words)
    }
  },
})

/** With limits. They hold for typing and for the calendar, so name them in a `FieldDescription`. */
export const Limits = meta.story({
  name: 'With limits',
  render: () => (
    <div className="w-72">
      <Field>
        <FieldLabel>Last day</FieldLabel>
        <DatePicker min="2026-10-05" max="2026-10-30" blocked={['2026-10-26']} today={TODAY} />
        <FieldDescription>From October 5 to 30, except the 26th.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Last day' })
    await expect(input).toHaveAccessibleDescription('From October 5 to 30, except the 26th.')
  },
})

function Required(): ReactElement {
  const [day, setDay] = useState<string | null>(null)
  return (
    <div className="w-72">
      <Field invalid={day === null}>
        <FieldLabel>First day</FieldLabel>
        <DatePicker value={day} onValueChange={setDay} today={TODAY} />
        <FieldError>Choose the first day.</FieldError>
      </Field>
    </div>
  )
}

/** After a check of your app found that a date is missing. */
export const Invalid = meta.story({
  render: () => <Required />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'First day' })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Choose the first day/)
  },
})

/** When someone else decides the date, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72">
      <Field disabled>
        <FieldLabel>First day</FieldLabel>
        <DatePicker defaultValue="2026-10-01" today={TODAY} />
        <FieldDescription>Set by your organisation.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('textbox', { name: 'First day' })).toBeDisabled()
    await expect(canvas.getByRole('button')).toBeDisabled()
  },
})

/** On a phone the calendar opens as a drawer, with larger days. */
export const Phone = meta.story({
  name: 'On a phone',
  globals: atWidth.narrow,
  parameters: { layout: 'padded' },
  render: () => (
    <Field>
      <FieldLabel>First day</FieldLabel>
      <DatePicker defaultValue="2026-10-20" today={TODAY} />
    </Field>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Change the date/ }))
    const drawer = await screen.findByRole('dialog', { name: 'Choose a date' })
    if (window.innerWidth < 640) await expect(drawer).toHaveAttribute('data-slot', 'drawer-content')
    const day = within(drawer).getByRole('button', { name: 'Tuesday, October 20, 2026' })
    // 44px. A browser may report 43.99997, because it calculates sizes in fractions.
    if (window.innerWidth < 640) await expect(day.getBoundingClientRect().height).toBeGreaterThan(43.99)
  },
})

/** The open calendar in the dark mode. */
export const Dark = Open.extend({
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Change the date/ }))
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeVisible())
  },
})

/** The same on a page from right to left. */
export const RightToLeft = Open.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
