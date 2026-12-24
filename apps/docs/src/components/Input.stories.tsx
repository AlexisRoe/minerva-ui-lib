import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Input',
  component: Input,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Inputs() {
  return (
    <div className="flex w-80 flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Sender</FieldLabel>
        <Input placeholder="name@example.com" type="email" />
      </Field>
      <Field>
        <FieldLabel>Search the quarantine</FieldLabel>
        <Input type="search" />
      </Field>
    </div>
  )
}

/** One line of text. Always inside a `Field`, so it has a label. */
export const OnPaper = meta.story({
  name: 'With a label',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Sender</FieldLabel>
        <Input type="email" autoComplete="off" />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Sender' })).toHaveAttribute('type', 'email')
  },
})

/** For digits that are not a quantity, such as a code. `inputMode` opens the number keys on a phone. */
export const Digits = meta.story({
  name: 'Digits',
  render: () => (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Sign-in code</FieldLabel>
        <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="max-w-32" />
        <FieldDescription>The 6 digits from your email.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Sign-in code' })
    await userEvent.type(input, '1234567')
    await expect(input).toHaveValue('123456')
    await expect(input.getBoundingClientRect().width).toBe(128)
  },
})

/** After a check found a mistake. The field takes care of the ring and the message. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field invalid>
        <FieldLabel>Sender</FieldLabel>
        <Input type="email" defaultValue="sender@" />
        <FieldError>Enter a full email address, such as sender@example.com.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Sender' })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this: Enter a full email address/)
  },
})

/** When people may see the value but not change it, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field disabled>
        <FieldLabel>Company</FieldLabel>
        <Input defaultValue="Example Ltd" />
        <FieldDescription>Set by your organisation.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Company' })
    await expect(input).toBeDisabled()
    await expect(input).toHaveAccessibleDescription('Set by your organisation.')
  },
})

/** The same field in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Sender' })
    await expect(getComputedStyle(input).backgroundColor).toBe('rgb(21, 20, 46)')
    await expect(getComputedStyle(input).color).toBe('rgb(255, 255, 255)')
  },
})

/** 16px text, so mobile browsers don't zoom. Tab moves from one input to the next. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Inputs />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Sender' })
    await expect(getComputedStyle(input).fontSize).toBe('16px')
    await expect(getComputedStyle(input).borderTopLeftRadius).toBe('12px')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('searchbox', { name: 'Search the quarantine' })).toHaveFocus()
  },
})
