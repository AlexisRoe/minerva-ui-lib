import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { type FormEvent, type ReactElement, useState } from 'react'

/** Every Phase 2 component, public exports only (spec 10.1). Invented data. */
export function App(): ReactElement {
  const [address, setAddress] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [released, setReleased] = useState(false)
  const invalid = submitted && !address.includes('@')

  function save(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <h1 className="font-display text-h3 font-semibold">Quarantine</h1>
      <form noValidate onSubmit={save} className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
        <Field invalid={invalid}>
          <FieldLabel>Help address</FieldLabel>
          <Input type="email" value={address} onChange={(event) => setAddress(event.target.value)} />
          <FieldDescription>Reporters see this address in their feedback.</FieldDescription>
          <FieldError>Enter a full email address, such as help@example.com.</FieldError>
        </Field>
        <Button type="submit" className="self-start">
          Save address
        </Button>
      </form>
      <Dialog>
        <DialogTrigger render={<Button variant="secondary" className="self-start" />}>Release email</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Release this email?</DialogTitle>
            <DialogDescription>It goes back to the inboxes of 12 people.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Keep in quarantine</DialogClose>
            <DialogClose render={<Button />} onClick={() => setReleased(true)}>
              Release email
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p role="status" className="text-body">
        {released ? 'Released.' : ''}
      </p>
    </main>
  )
}
