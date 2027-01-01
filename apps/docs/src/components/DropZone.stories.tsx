import { Button } from 'minerva-ui-lib/components/button'
import { DropZone, type DropZoneProps } from 'minerva-ui-lib/components/drop-zone'
import { Field, FieldLabel } from 'minerva-ui-lib/components/field'
import { FileInput } from 'minerva-ui-lib/components/file-input'
import { UntrustedText } from 'minerva-ui-lib/security'
import { type ReactElement, useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { atWidth } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Components/DropZone', component: DropZone, parameters: { layout: 'padded', grounds: ['light', 'dark'] } })

/** Sends the events of a drag with these files, as a browser does. */
function drag(target: Element, types: readonly string[], ...files: File[]): void {
  const dataTransfer = new DataTransfer()
  for (const file of files) dataTransfer.items.add(file)
  for (const type of types) target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }))
}
const email = (name: string) => new File(['From: sender@example.com'], name, { type: 'message/rfc822' })
const WHOLE = ['dragenter', 'dragover', 'drop']

/** A form that says which file it would send. */
function EmailForm({ multiple, ...props }: Partial<DropZoneProps> & { multiple?: boolean }): ReactElement {
  const [sent, setSent] = useState<string[]>()
  return (
    <form
      className="flex max-w-2xl flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(new FormData(event.currentTarget).getAll('email').map((file) => (file as File).name))
      }}
    >
      <DropZone title="Drop an email here" hint={multiple ? 'One or more .eml or .msg files.' : 'One .eml or .msg file.'} {...props}>
        <Field name="email">
          <FieldLabel>Email file</FieldLabel>
          <FileInput accept=".eml,.msg" multiple={multiple} required />
        </Field>
      </DropZone>
      <Button type="submit">Send email</Button>
      {sent ? (
        <p data-testid="sent" className="font-body text-label">
          Sent: <UntrustedText text={sent.join(', ')} />
        </p>
      ) : null}
    </form>
  )
}

/** In a web app. The file may be dropped anywhere on the area, and the form sends it. */
export const WithFileInput = meta.story({
  name: 'With a FileInput',
  globals: { ground: 'light' },
  render: () => <EmailForm />,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText<HTMLInputElement>('Email file')
    drag(canvas.getByRole('heading', { name: 'Drop an email here' }), WHOLE, email('report.eml'))
    await expect(input.files?.[0]?.name).toBe('report.eml')
    await userEvent.click(canvas.getByRole('button', { name: 'Send email' }))
    await expect(canvas.getByTestId('sent')).toHaveTextContent('Sent: report.eml')
  },
})

const choose = fn()

/** In a desktop app. The button asks the trusted part of the app for the file. A drop is stopped, and nothing is read. */
export const WithButton = meta.story({
  name: 'With a button',
  render: () => (
    <DropZone title="Drop an email here" hint="One .eml or .msg file. Minerva opens it for you." className="max-w-2xl">
      <Button onClick={choose}>Choose a file</Button>
    </DropZone>
  ),
  play: async ({ canvas }) => {
    choose.mockClear()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Choose a file' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(choose).toHaveBeenCalledTimes(1)
    const group = canvas.getByRole('group', { name: 'Drop an email here' })
    drag(group, WHOLE, email('report.eml'))
    await expect(choose).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(group).not.toHaveAttribute('data-over'))
  },
})

/** While a file is over the area. The edge turns solid, and the parts inside don't interrupt it. */
export const Over = meta.story({
  name: 'A file over it',
  render: () => <EmailForm />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Drop an email here' })
    drag(group, ['dragenter', 'dragover'], email('report.eml'))
    drag(canvas.getByLabelText('Email file'), ['dragenter'], email('report.eml'))
    drag(group, ['dragleave'], email('report.eml'))
    await waitFor(() => expect(group).toHaveAttribute('data-over', 'true'))
    await expect(getComputedStyle(group).borderStyle).toBe('solid')
  },
})

/** A file that does not fit. The words say why, and screen readers read them aloud. The name comes from outside. */
export const Refused = meta.story({
  name: 'A file that does not fit',
  render: () => <EmailForm />,
  play: async ({ canvas }) => {
    drag(canvas.getByRole('group', { name: 'Drop an email here' }), WHOLE, new File(['MZ'], 'invoice\u202Elme.exe'))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('this kind of file does not fit: invoice'))
    await expect(canvas.getByRole('status')).toHaveTextContent('U+202E')
  },
})

/** Several files. The ones that fit are taken, and the others are named. */
export const Multiple = meta.story({
  name: 'Several files',
  render: () => <EmailForm multiple />,
  play: async ({ canvas }) => {
    drag(canvas.getByRole('group', { name: 'Drop an email here' }), WHOLE, email('first.eml'), email('second.eml'), email('photo.png'))
    await expect(canvas.getByLabelText<HTMLInputElement>('Email file').files).toHaveLength(2)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('photo.png'))
  },
})

/** While the app works on a file. Another drop is ignored, and your button is switched off too. */
export const Busy = meta.story({
  render: () => (
    <DropZone busy title="Drop an email here" hint="Minerva is opening report.eml. This takes a moment." className="max-w-2xl">
      <Button disabled>Choose a file</Button>
    </DropZone>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Drop an email here' })
    await expect(group).toHaveAttribute('aria-busy', 'true')
    drag(group, ['dragenter', 'dragover'], email('report.eml'))
    await expect(group).not.toHaveAttribute('data-over')
  },
})

/** When nobody can send a file, with the reason in the hint. */
export const Disabled = meta.story({
  render: () => <EmailForm disabled hint="Uploads are switched off. Ask your administrator." />,
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Email file')).toBeDisabled()
  },
})

/** The same area in the dark mode. */
export const OnMidnight = WithFileInput.extend({ name: 'Dark', globals: { ground: 'dark' } })

/** The highlight in the dark mode. */
export const OverOnMidnight = Over.extend({ name: 'Dark, a file over it', globals: { ground: 'dark' } })

/** On a phone, where people choose the file. In German, which needs more room. */
export const Phone = meta.story({
  name: 'On a phone, in German',
  globals: { ...atWidth.narrow, language: 'de' },
  render: () => (
    <DropZone title="E-Mail hierher ziehen" hint="Eine Datei mit der Endung .eml oder .msg.">
      <Field name="email">
        <FieldLabel>E-Mail-Datei</FieldLabel>
        <FileInput accept=".eml,.msg" />
      </Field>
    </DropZone>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    drag(canvas.getByRole('group', { name: 'E-Mail hierher ziehen' }), WHOLE, email('a.eml'), email('b.eml'))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Nichts hinzugefügt. Ziehe nur eine Datei hierher.'))
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
  },
})
