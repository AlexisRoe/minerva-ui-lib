import { Alert, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Button } from 'minerva-ui-lib/components/button'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { type FormEvent, useRef, useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Patterns/Form with validation', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/**
 * Errors appear on submit, not while somebody types. Focus goes to the first field with an error, and
 * an error goes away as soon as its field changes.
 */
function Contact() {
  const [values, setValues] = useState({ address: '', note: '' })
  const [errors, setErrors] = useState<{ address?: boolean; note?: boolean }>({})
  const [saved, setSaved] = useState(false)
  const address = useRef<HTMLInputElement>(null)
  const note = useRef<HTMLTextAreaElement>(null)

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const found = { address: !/^[^\s@]+@[^\s@]+$/.test(values.address), note: values.note.trim() === '' }
    setErrors(found)
    setSaved(!(found.address || found.note))
    if (found.address) address.current?.focus()
    else if (found.note) note.current?.focus()
  }
  function change(name: 'address' | 'note', value: string): void {
    setValues((before) => ({ ...before, [name]: value }))
    setErrors((before) => ({ ...before, [name]: false }))
    setSaved(false)
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-label="Help contact"
      className="flex w-72 flex-col items-start gap-6 rounded-xl bg-card p-6 text-card-foreground shadow-card sm:w-96"
    >
      <Field invalid={errors.address ?? false} className="w-full">
        <FieldLabel>Help address</FieldLabel>
        <Input ref={address} type="email" value={values.address} onChange={(event) => change('address', event.target.value)} />
        <FieldDescription>People see it when they need help.</FieldDescription>
        <FieldError>Enter a full address, such as help@example.com.</FieldError>
      </Field>
      <Field invalid={errors.note ?? false} className="w-full">
        <FieldLabel>Note for reporters</FieldLabel>
        <Textarea ref={note} value={values.note} onChange={(event) => change('note', event.target.value)} />
        <FieldError>Write one sentence.</FieldError>
      </Field>
      <Button type="submit">Save contact</Button>
      {saved && (
        <Alert role="status">
          <AlertTitle>Contact saved</AlertTitle>
          <AlertDescription>People see it from now on.</AlertDescription>
        </Alert>
      )}
    </form>
  )
}

async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  const address = canvas.getByRole('textbox', { name: 'Help address' })
  const note = canvas.getByRole('textbox', { name: 'Note for reporters' })
  await userEvent.click(canvas.getByRole('button', { name: 'Save contact' }))
  await expect(address).toHaveFocus()
  await expect(note).toHaveAttribute('aria-invalid', 'true')
  await userEvent.type(address, 'help@example.com')
  await expect(address).not.toHaveAttribute('aria-invalid', 'true')
  await userEvent.keyboard('{Enter}')
  await expect(note).toHaveFocus()
}

/** Left with one error, so the contrast check sees it. */
export const OnPaper = meta.story({ name: 'On Paper', globals: { ground: 'paper' }, render: () => <Contact />, play })
export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Contact />, play })
export const Saved = meta.story({
  name: 'Saved',
  render: () => <Contact />,
  play: async (context) => {
    await play(context)
    await userEvent.keyboard('Call us at any time.')
    await userEvent.click(within(context.canvasElement).getByRole('button', { name: 'Save contact' }))
    await expect(within(context.canvasElement).getByRole('status')).toHaveTextContent('Contact saved')
  },
})
