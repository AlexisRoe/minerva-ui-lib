import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Label } from 'minerva-ui-lib/components/label'
import { useState } from 'react'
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

/** One yes-or-no choice, saved with the form. The label goes around the box, so the words can be clicked too. */
export const OnPaper = meta.story({
  name: 'One choice',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="notify">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox />
          Tell the reporter
        </FieldLabel>
        <FieldDescription>They get one short email.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Tell the reporter' })
    await userEvent.click(within(canvasElement).getByText('Tell the reporter'))
    await expect(box).toHaveAttribute('aria-checked', 'true')
  },
})

/** Several choices from a short list, in a `<fieldset>` whose `<legend>` asks the question. */
export const Several = meta.story({
  name: 'Several choices',
  render: () => (
    <fieldset className="flex w-72 flex-col gap-3 rounded-xl bg-card p-6 shadow-card">
      <legend className="contents font-body text-label font-normal">Who gets the summary?</legend>
      <Field name="administrators">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox defaultChecked />
          Administrators
        </FieldLabel>
      </Field>
      <Field name="leads">
        <FieldLabel className="flex items-center gap-2">
          <Checkbox />
          Team leads
        </FieldLabel>
      </Field>
    </fieldset>
  ),
  play: async ({ canvasElement }) => {
    const group = within(within(canvasElement).getByRole('group', { name: 'Who gets the summary?' }))
    await expect(group.getAllByRole('checkbox')).toHaveLength(2)
  },
})

/** One box for a whole list. `indeterminate` says that only some of the choices below are checked. */
export const Mixed = meta.story({
  name: 'All, some or none',
  render: function Teams() {
    const [finance, setFinance] = useState(true)
    const [legal, setLegal] = useState(false)
    const setAll = (checked: boolean) => {
      setFinance(checked)
      setLegal(checked)
    }
    return (
      <div className="flex w-72 flex-col gap-3 rounded-xl bg-card p-6 shadow-card">
        <Label>
          <Checkbox checked={finance && legal} indeterminate={finance !== legal} onCheckedChange={setAll} />
          All teams
        </Label>
        <Label className="ml-6">
          <Checkbox checked={finance} onCheckedChange={setFinance} />
          Finance
        </Label>
        <Label className="ml-6">
          <Checkbox checked={legal} onCheckedChange={setLegal} />
          Legal
        </Label>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const all = canvas.getByRole('checkbox', { name: 'All teams' })
    await expect(all).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Legal' }))
    await expect(all).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(all)
    await expect(canvas.getByRole('checkbox', { name: 'Finance' })).toHaveAttribute('aria-checked', 'false')
  },
})

/** When the form cannot go on without a yes. The message says what to confirm. */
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

/** When people cannot change the choice. The words and the reason stay readable. */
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

/** The same choice in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** Unchecked, checked and mixed. Space toggles, and so does a click on the label. */
export const Keyboard = meta.story({
  tags: ['test-only'],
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
export const StatesOnMidnight = meta.story({
  name: 'States on Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  render: () => <Choices />,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByRole('checkbox', { name: 'Keep a copy' })).backgroundColor).toBe('rgb(255, 255, 255)')
  },
})
