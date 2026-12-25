import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { FileInput } from 'minerva-ui-lib/components/file-input'
import { UntrustedText } from 'minerva-ui-lib/security'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/FileInput',
  component: FileInput,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** One file. `accept` helps people find it, and the description says the same in words. */
export const OnPaper = meta.story({
  name: 'One file',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="email">
        <FieldLabel>Email file</FieldLabel>
        <FileInput accept=".eml,.msg" />
        <FieldDescription>An .eml or .msg file.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText<HTMLInputElement>('Email file')
    await expect(input.type).toBe('file')
    await expect(input).toHaveAccessibleDescription('An .eml or .msg file.')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.upload(input, new File(['From: sender@example.com'], 'report.eml', { type: 'message/rfc822' }))
    await expect(input.files?.[0]?.name).toBe('report.eml')
  },
})

/** When the page shows what was picked. The name comes from outside, so show it with `UntrustedText`. */
export const PickedFile = meta.story({
  name: 'Showing the file',
  render: function EmailFile() {
    const [file, setFile] = useState<File>()
    return (
      <div className="flex w-72 flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
        <Field name="email">
          <FieldLabel>Email file</FieldLabel>
          <FileInput accept=".eml,.msg" onChange={(event) => setFile(event.target.files?.[0])} />
        </Field>
        <p role="status" className="font-body text-label font-normal">
          {file ? <UntrustedText text={file.name} /> : 'No email yet.'}
        </p>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('status')).toHaveTextContent('No email yet.')
    await userEvent.upload(canvas.getByLabelText('Email file'), new File(['From: sender@example.com'], 'report.eml', { type: 'message/rfc822' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('report.eml')
  },
})

/** When several emails belong to one report. */
export const Multiple = meta.story({
  name: 'Several files',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="emails">
        <FieldLabel>Email files</FieldLabel>
        <FileInput accept=".eml,.msg" multiple />
        <FieldDescription>One or more .eml or .msg files.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText<HTMLInputElement>('Email files')
    await userEvent.upload(input, [new File(['1'], 'first.eml'), new File(['2'], 'second.eml')])
    await expect(input.files).toHaveLength(2)
  },
})

/** After the server refused the file. The message says which file to choose. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid name="email">
        <FieldLabel>Email file</FieldLabel>
        <FileInput accept=".eml,.msg" />
        <FieldDescription>An .eml or .msg file.</FieldDescription>
        <FieldError>Choose an .eml or .msg file.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Email file')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this: Choose an .eml/)
  },
})

/** When nobody can send a file, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field disabled name="email">
        <FieldLabel>Email file</FieldLabel>
        <FileInput accept=".eml,.msg" />
        <FieldDescription>Uploads are switched off.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText('Email file')).toBeDisabled()
  },
})

/** The same field in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByLabelText('Email file')).backgroundColor).toBe('rgb(20, 20, 20)')
  },
})

const onChange = fn()

/** The app hears about a picked file once. */
export const Change = meta.story({
  name: 'File picked',
  tags: ['test-only'],
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="email">
        <FieldLabel>Email file</FieldLabel>
        <FileInput accept=".eml,.msg" onChange={onChange} />
        <FieldDescription>An .eml or .msg file.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    onChange.mockClear()
    const input = within(canvasElement).getByLabelText<HTMLInputElement>('Email file')
    await userEvent.upload(input, new File(['From: sender@example.com'], 'report.eml', { type: 'message/rfc822' }))
    await expect(input.files?.[0]?.name).toBe('report.eml')
    await expect(onChange).toHaveBeenCalledTimes(1)
  },
})
