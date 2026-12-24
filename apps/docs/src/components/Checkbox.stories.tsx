import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Choices() {
  return (
    <div className="flex w-72 flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
      <Field name="notify">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox />
          Tell the reporter
        </FieldLabel>
        <FieldDescription>They get one short email.</FieldDescription>
      </Field>
      <Field name="copy">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox defaultChecked />
          Keep a copy
        </FieldLabel>
      </Field>
      <Field name="all">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox indeterminate />
          All teams
        </FieldLabel>
      </Field>
    </div>
  )
}

/** Unchecked, checked and mixed. Space toggles, and so does a click on the label. */
export const OnPaper = meta.story({
  name: 'Checkbox on Paper',
  globals: { ground: 'paper' },
  render: () => <Choices />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const notify = canvas.getByRole('checkbox', { name: 'Tell the reporter' })
    await expect(notify).toHaveAccessibleDescription('They get one short email.')
    await expect(canvas.getByRole('checkbox', { name: 'All teams' })).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.tab()
    await expect(notify).toHaveFocus()
    await expect(getComputedStyle(notify).outlineWidth).toBe('2px')
    await userEvent.keyboard(' ')
    await expect(notify).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard(' ')
    await expect(notify).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(canvas.getByText('Tell the reporter'))
    await expect(notify).toHaveAttribute('aria-checked', 'true')
    // The state is a mark, not colour alone.
    await expect(notify.querySelector('svg')).toBeVisible()
    await expect(getComputedStyle(canvas.getByRole('checkbox', { name: 'Keep a copy' })).backgroundColor).toBe('rgb(36, 36, 36)')
    // The target is larger than the box (spec 6.1, rule 5).
    await expect(Number.parseFloat(getComputedStyle(notify, '::after').height)).toBeGreaterThanOrEqual(24)
  },
})

/** On Midnight the checked box is white, never violet: that marks the suggested next step. */
export const OnMidnight = meta.story({
  name: 'Checkbox on Midnight',
  globals: { ground: 'night' },
  render: () => <Choices />,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByRole('checkbox', { name: 'Keep a copy' })).backgroundColor).toBe('rgb(255, 255, 255)')
  },
})

/** Invalid: the ring on the box, and the message read with it. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid name="agree">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox required />I checked the sender
        </FieldLabel>
        <FieldError>Confirm that you checked the sender.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'I checked the sender' })
    await expect(box).toHaveAttribute('aria-invalid', 'true')
    await expect(box).toHaveAccessibleDescription(/Check this: Confirm/)
    await expect(getComputedStyle(box).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
  },
})

/** Disabled: the box dims, the label and the reason do not. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field disabled name="audit">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox defaultChecked />
          Log every release
        </FieldLabel>
        <FieldDescription>Required by your organisation.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Log every release' })
    await expect(box).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(within(canvasElement).getByText('Log every release'))
    await expect(box).toHaveAttribute('aria-checked', 'true')
    await expect(getComputedStyle(within(canvasElement).getByText('Log every release')).opacity).toBe('1')
  },
})
