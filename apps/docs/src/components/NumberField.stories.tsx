import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from 'minerva-ui-lib/components/number-field'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/NumberField',
  component: NumberField,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** An exact number with limits. People type it, or step to it with the buttons and the arrow keys. */
export const OnPaper = meta.story({
  name: 'With limits',
  globals: { ground: 'light' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="days">
        <FieldLabel>Days in quarantine</FieldLabel>
        <NumberField defaultValue={30} min={1} max={90}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldDescription>From 1 to 90.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'Days in quarantine' })
    await expect(input).toHaveAccessibleDescription('From 1 to 90.')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.keyboard('{ArrowUp}')
    await expect(input).toHaveValue('31')
    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }))
    await expect(input).toHaveValue('30')
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
    await expect(input).toHaveValue('31')
    // Typing past the limit is corrected when focus leaves.
    await userEvent.clear(input)
    await userEvent.type(input, '400')
    await userEvent.tab()
    await expect(input).toHaveValue('90')
    await expect(canvas.getByRole('button', { name: 'Increase' })).toBeDisabled()
  },
})

/** A percentage or a unit: `format` writes it, and `step` fits it. The value stays a plain number, here 0.25. */
export const Percentage = meta.story({
  name: 'Percentage',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="share">
        <FieldLabel>Reports to check by hand</FieldLabel>
        <NumberField defaultValue={0.25} min={0} max={1} step={0.05} format={{ style: 'percent' }} className="max-w-40">
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'Reports to check by hand' })
    await expect(input).toHaveValue('25%')
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
    await expect(input).toHaveValue('30%')
  },
})

/** For a number that people know and type, where single steps make no sense. */
export const WithoutButtons = meta.story({
  name: 'Without buttons',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="people">
        <FieldLabel>People in your organisation</FieldLabel>
        <NumberField min={1}>
          <NumberFieldInput className="px-3 text-start" />
        </NumberField>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'People in your organisation' })
    await expect(canvas.queryByRole('button')).toBeNull()
    await userEvent.type(input, '1200')
    await userEvent.tab()
    await expect(input).toHaveValue('1,200')
  },
})

/** After a check found a mistake. The message repeats the limits. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid name="days">
        <FieldLabel>Days in quarantine</FieldLabel>
        <NumberField defaultValue={30} min={1} max={90}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldDescription>From 1 to 90.</FieldDescription>
        <FieldError>Enter a number from 1 to 90.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Days in quarantine' })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this: Enter a number/)
    await expect(getComputedStyle(input).boxShadow).toBe('rgb(200, 30, 30) 0px 0px 0px 2px inset')
  },
})

/** When someone else decides the number, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field disabled name="days">
        <FieldLabel>Days in quarantine</FieldLabel>
        <NumberField defaultValue={30} min={1} max={90}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldDescription>Set by your organisation.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('textbox', { name: 'Days in quarantine' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Increase' })).toBeDisabled()
  },
})

/** The same field in the dark mode. */
export const OnMidnight = OnPaper.extend({
  name: 'Dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByRole('textbox', { name: 'Days in quarantine' })).backgroundColor).toBe('rgb(20, 20, 20)')
  },
})

/** The same on a page from right to left. */
export const RightToLeft = OnPaper.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
