import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
import { type ReactElement, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { type Email, parcel } from '../frame.tsx'

/** One black button, one short confirmation. The page and the Outlook task pane share it. */
export function ReportEmail({ email = parcel }: { email?: Email }): ReactElement {
  const [sent, setSent] = useState(false)
  const confirmation = useRef<HTMLDivElement>(null)

  function report(): void {
    flushSync(() => setSent(true))
    // The button is gone, so focus goes to what replaced it.
    confirmation.current?.focus()
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Heading level={1} size="h3">
        Report an email
      </Heading>
      {sent ? (
        <div ref={confirmation} tabIndex={-1} className="flex flex-col gap-2 outline-none">
          <Text>Thanks for reporting this. The IT team will look at it.</Text>
          <Text>You don’t need to do anything else. Leave the email closed until you hear from us.</Text>
        </div>
      ) : (
        <>
          <Text>Does this email look odd to you? Send it to the IT team. A wrong guess is fine.</Text>
          <EmailSummaryCard
            sender={email.sender}
            address={email.address}
            subject={email.subject}
            received={email.received}
            actions={<Button onClick={report}>Report email</Button>}
          />
        </>
      )}
    </div>
  )
}
