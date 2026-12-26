import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { fromBlob, fromUrl, HexView, SafeLink, safeRedirectPath, UntrustedText, UntrustedUrl } from 'minerva-ui-lib/security'
import { type FormEvent, type ReactElement, useState } from 'react'

/** A reported email, as an API would deliver it: hostile strings (spec 8.2). Invented data. */
const reported = {
  subject: 'invoice_2026\u202Efdp.exe <img src=x onerror=alert(1)>',
  link: 'https://login.example.com@evil.example/reset',
}

/** Its attachment, which the server gives page by page (public/attachment.bin). */
const attachment = fromUrl('/attachment.bin', 300)
/** A server without such a file sends index.html in its place, with status 200. */
const wrong = fromUrl('/no-attachment')
const onTheDevice = fromBlob(new Blob(['PK']))

/** Every Phase 2 and 3 export, public paths only (spec 10.1). Invented data. */
export function Quarantine(): ReactElement {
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
      <h1 className="font-display text-h3 font-black">Quarantine</h1>
      <section aria-label="Reported email" className="flex flex-col gap-3 rounded-xl bg-card p-6 shadow-card">
        {/* The one font of the package, so the check can see it load under the policy. */}
        <p className="font-mono text-mono">QR-4711</p>
        <p className="text-body">
          <UntrustedText text={reported.subject} />
        </p>
        <UntrustedUrl url={reported.link} className="text-label" />
      </section>
      <HexView fileName="invoice.pdf" source={attachment} />
      <HexView fileName="no-attachment.pdf" source={wrong} />
      <HexView fileName="archive.zip" source={onTheDevice} />
      <SafeLink href={safeRedirectPath(new URLSearchParams(window.location.search).get('next'), '/')} className="self-start">
        Back to the list
      </SafeLink>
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
