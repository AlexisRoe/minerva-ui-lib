import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Textarea',
  component: Textarea,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Note({ invalid = false, disabled = false }: { invalid?: boolean; disabled?: boolean }) {
  return (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid={invalid} disabled={disabled}>
        <FieldLabel>Note for the reporter</FieldLabel>
        <Textarea name="note" />
        <FieldDescription>{disabled ? 'This report is closed, so the note cannot change.' : 'The reporter reads this in their feedback.'}</FieldDescription>
        <FieldError>Write at least one sentence.</FieldError>
      </Field>
    </div>
  )
}

/** Linked to its label and description by the field. Enter starts a new line, and the field grows. */
export const OnPaper = meta.story({
  name: 'Textarea on Paper',
  globals: { ground: 'paper' },
  render: () => <Note />,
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

/** On Night Card. */
export const OnMidnight = meta.story({
  name: 'Textarea on Midnight',
  globals: { ground: 'night' },
  render: () => <Note />,
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(getComputedStyle(note).backgroundColor).toBe('rgb(21, 20, 46)')
    await expect(getComputedStyle(note).color).toBe('rgb(255, 255, 255)')
  },
})

/** Invalid: the same ring and message as Input (ADR 0023). */
export const Invalid = meta.story({
  render: () => <Note invalid />,
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(note).toHaveAttribute('aria-invalid', 'true')
    await expect(note).toHaveAccessibleDescription(/Check this: Write at least one sentence/)
    await expect(getComputedStyle(note).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
  },
})

/** Disabled, with the written reason at full contrast (spec 5.3). */
export const Disabled = meta.story({
  render: () => <Note disabled />,
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole('textbox', { name: 'Note for the reporter' })
    await expect(note).toBeDisabled()
    await expect(getComputedStyle(note).opacity).toBe('0.5')
    await expect(note).toHaveAccessibleDescription(/cannot change/)
  },
})
