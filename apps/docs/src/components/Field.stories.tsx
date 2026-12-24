import { Button } from 'minerva-ui-lib/components/button'
import { Combobox, ComboboxInput } from 'minerva-ui-lib/components/combobox'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { FileInput } from 'minerva-ui-lib/components/file-input'
import { Input } from 'minerva-ui-lib/components/input'
import { InputGroup, InputGroupInput } from 'minerva-ui-lib/components/input-group'
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from 'minerva-ui-lib/components/number-field'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { Select, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Field',
  component: Field,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function EmailField({ invalid = false }: { invalid?: boolean }) {
  return (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field invalid={invalid}>
        <FieldLabel>Help address</FieldLabel>
        <Input type="email" defaultValue={invalid ? 'help@' : ''} />
        <FieldDescription>Reporters see this address in their feedback.</FieldDescription>
        <FieldError>Enter a full email address, such as help@example.com.</FieldError>
      </Field>
    </div>
  )
}

/** Label, input and description, linked by the field without extra props. */
export const OnPaper = meta.story({
  name: 'Field on Paper',
  globals: { ground: 'paper' },
  render: () => <EmailField />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Help address' })
    await expect(input).toHaveAccessibleDescription('Reporters see this address in their feedback.')
    await expect(input).not.toHaveAttribute('aria-invalid', 'true')
    await expect(within(canvasElement).queryByText(/Check this:/)).toBeNull()
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('help@example.com')
    await expect(input).toHaveValue('help@example.com')
  },
})

/** Invalid: a 2px red ring, an icon, and a red message starting with "Check this:", read with the field (spec 5.3, ADR 0023). */
export const Invalid = meta.story({
  name: 'Invalid on Paper',
  globals: { ground: 'paper' },
  render: () => <EmailField invalid />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Help address' })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this: Enter a full email address/)
    await expect(getComputedStyle(input).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
    const error = canvasElement.querySelector('[data-slot="field-error"]') as HTMLElement
    await expect(getComputedStyle(error).color).toBe('rgb(198, 40, 40)')
    await expect(error.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    // The label stays Ink, so the field's name stays readable.
    await expect(getComputedStyle(within(canvasElement).getByText('Help address')).color).toBe('rgb(36, 36, 36)')
  },
})

/** On Midnight the ring and message use Night Error, and the ring joins the night focus ring. */
export const InvalidOnMidnight = meta.story({
  name: 'Invalid on Midnight',
  globals: { ground: 'night' },
  render: () => <EmailField invalid />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Help address' })
    await expect(getComputedStyle(input).boxShadow).toBe('rgb(249, 112, 102) 0px 0px 0px 2px inset')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).boxShadow).toContain('rgb(194, 146, 255) 0px 0px 0px 4px')
    await expect(getComputedStyle(input).boxShadow).toContain('rgb(249, 112, 102) 0px 0px 0px 2px inset')
  },
})

/** Validation runs on blur; the message appears and is announced with the field. */
export const ValidateOnBlur = meta.story({
  name: 'Validation on blur',
  render: () => (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field validationMode="onBlur" validate={(value) => (String(value).includes('@') ? null : 'error')}>
        <FieldLabel>Help address</FieldLabel>
        <Input type="text" />
        <FieldError>Enter a full email address, such as help@example.com.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Help address' })
    await userEvent.type(input, 'help')
    await userEvent.tab()
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'))
    await expect(within(canvasElement).getByText(/Check this:/)).toBeVisible()
    await userEvent.type(input, '@example.com')
    await userEvent.tab()
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid', 'true'))
  },
})

/** Disabled: 50% opacity and a written reason (spec 5.3). */
export const Disabled = meta.story({
  render: () => (
    <div className="w-80 rounded-xl bg-card p-6 shadow-card">
      <Field disabled>
        <FieldLabel>Help address</FieldLabel>
        <Input type="email" defaultValue="help@example.com" />
        <FieldDescription>Set by your organisation. Ask an administrator to change it.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Help address' })
    await expect(input).toBeDisabled()
    await expect(input).toHaveAccessibleDescription(/Ask an administrator/)
  },
})

/** With a mouse, every field on one line is as high as a button, so they line up in a row. */
export const Heights = meta.story({
  name: 'As high as a button',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex w-160 max-w-full flex-wrap items-start gap-2.5 rounded-xl bg-card p-6 shadow-card *:w-44">
      <Button>Save address</Button>
      <Input aria-label="Address" defaultValue="help@example.com" />
      <SearchField aria-label="Search" />
      <Select items={[{ value: 'week', label: 'Week' }]} defaultValue="week">
        <SelectTrigger aria-label="Show">
          <SelectValue />
        </SelectTrigger>
      </Select>
      <Combobox items={['example.com']}>
        <ComboboxInput aria-label="Domain" />
      </Combobox>
      <NumberField defaultValue={30}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Days" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <InputGroup>
        <InputGroupInput aria-label="Company" />
      </InputGroup>
      <FileInput aria-label="Email file" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('[data-slot=button]')?.parentElement as HTMLElement
    // Base UI adds hidden inputs for the form. They have no data-slot.
    await expect([...row.querySelectorAll(':scope > [data-slot]')].map((child) => child.getBoundingClientRect().height)).toEqual(Array(8).fill(36))
  },
})
