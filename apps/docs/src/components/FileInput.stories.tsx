import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { FileInput, type FileInputProps } from 'minerva-ui-lib/components/file-input'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/FileInput',
  component: FileInput,
  args: { onChange: fn() },
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function EmailFile({ invalid = false, disabled = false, onChange }: { invalid?: boolean; disabled?: boolean; onChange?: FileInputProps['onChange'] }) {
  return (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid={invalid} disabled={disabled} name="email">
        <FieldLabel>Email file</FieldLabel>
        <FileInput accept=".eml,.msg" onChange={onChange} />
        <FieldDescription>{disabled ? 'Uploads are switched off.' : 'An .eml or .msg file.'}</FieldDescription>
        <FieldError>Choose an .eml or .msg file.</FieldError>
      </Field>
    </div>
  )
}

/** The browser's own input: it writes its text in the person's language. */
export const OnPaper = meta.story({
  name: 'FileInput on Paper',
  globals: { ground: 'paper' },
  render: (args) => <EmailFile onChange={args.onChange} />,
  play: async ({ args, canvasElement }) => {
    const input = within(canvasElement).getByLabelText<HTMLInputElement>('Email file')
    await expect(input.type).toBe('file')
    await expect(input).toHaveAccessibleDescription('An .eml or .msg file.')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.upload(input, new File(['From: sender@example.com'], 'report.eml', { type: 'message/rfc822' }))
    await expect(input.files?.[0]?.name).toBe('report.eml')
    await expect(args.onChange).toHaveBeenCalledTimes(1)
  },
})

/** On Night Card. */
export const OnMidnight = meta.story({
  name: 'FileInput on Midnight',
  globals: { ground: 'night' },
  render: () => <EmailFile />,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByLabelText('Email file')).backgroundColor).toBe('rgb(21, 20, 46)')
  },
})

/** Invalid: the same ring and message as Input (ADR 0023). */
export const Invalid = meta.story({
  render: () => <EmailFile invalid />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Email file')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this: Choose an .eml/)
  },
})

/** Disabled, with the written reason (spec 5.3). */
export const Disabled = meta.story({
  render: () => <EmailFile disabled />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText('Email file')).toBeDisabled()
  },
})
