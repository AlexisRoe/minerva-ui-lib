import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Textarea',
  component: Textarea,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Text with several lines. It grows as people write. Always inside a `Field`, so it has a label. */
export const OnPaper = meta.story({
  name: 'With a label',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Note for the reporter</FieldLabel>
        <Textarea name="note" />
        <FieldDescription>The reporter reads this in their feedback.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(note.tagName).toBe('TEXTAREA')
    await expect(note).toHaveAccessibleDescription('The reporter reads this in their feedback.')
    await expect(getComputedStyle(note).fontSize).toBe('16px')
    await expect(getComputedStyle(note).borderTopLeftRadius).toBe('12px')
    const before = note.offsetHeight
    await userEvent.tab()
    await expect(note).toHaveFocus()
    await expect(getComputedStyle(note).outlineWidth).toBe('2px')
    await userEvent.keyboard('Thanks for reporting this.{Enter}It was a newsletter.{Enter}It is back in your inbox.{Enter}Nothing else to do.')
    await expect(note).toHaveValue('Thanks for reporting this.\nIt was a newsletter.\nIt is back in your inbox.\nNothing else to do.')
    await expect(note.offsetHeight).toBeGreaterThan(before)
  },
})

/** After a check found a mistake. The message says what to change. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid>
        <FieldLabel>Note for the reporter</FieldLabel>
        <Textarea name="note" />
        <FieldDescription>The reporter reads this in their feedback.</FieldDescription>
        <FieldError>Write at least one sentence.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(note).toHaveAttribute('aria-invalid', 'true')
    await expect(note).toHaveAccessibleDescription(/Check this: Write at least one sentence/)
    await expect(getComputedStyle(note).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
  },
})

/** When the text can no longer change, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field disabled>
        <FieldLabel>Note for the reporter</FieldLabel>
        <Textarea name="note" />
        <FieldDescription>This report is closed, so the note cannot change.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(note).toBeDisabled()
    await expect(getComputedStyle(note).opacity).toBe('0.5')
    await expect(note).toHaveAccessibleDescription(/cannot change/)
  },
})

/** For a text with a limit. `maxLength` stops the typing, and `max-h-60` lets a long text scroll. Say the limit in words. */
export const Limited = meta.story({
  name: 'With a limit',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Reason for the release</FieldLabel>
        <Textarea name="reason" maxLength={500} className="max-h-60" />
        <FieldDescription>Up to 500 characters.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const reason = within(canvasElement).getByRole('textbox', { name: 'Reason for the release' })
    await userEvent.click(reason)
    await userEvent.paste('One line.\n'.repeat(60))
    await expect(reason).toHaveProperty('value.length', 500)
    await expect(reason.offsetHeight).toBe(240)
  },
})

/** The same field in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(getComputedStyle(note).backgroundColor).toBe('rgb(21, 20, 46)')
    await expect(getComputedStyle(note).color).toBe('rgb(255, 255, 255)')
  },
})
