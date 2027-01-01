import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Code } from 'minerva-ui-lib/components/code'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { ArrowLeftIcon } from 'minerva-ui-lib/icons'
import { type Finding, FindingList } from 'minerva-ui-lib/minerva/finding-list'
import { FindingMarker, type FindingState } from 'minerva-ui-lib/minerva/finding-marker'
import { UntrustedEmailAddress, UntrustedText, UntrustedUrl } from 'minerva-ui-lib/security'
import { type MouseEvent, type ReactElement, type ReactNode, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { hostile, PageFrame, parcel } from '../frame.tsx'

/** A value of the email that a finding can be about. */
type Spot = 'sender' | 'address' | 'replyTo' | 'link' | 'attachment'

/** One finding as the backend sends it, with all its texts. Nothing here is worked out in the browser (ADR 0026). */
interface FullFinding extends Finding {
  /** The value it is about. Left out if it is about none. */
  spot?: Spot
  evidence: string
  why: string
}

interface Reported {
  sender: string
  address: string
  replyTo: string
  subject: string
  received: string
  link: string
  attachment: string
  findings: readonly FullFinding[]
}

/* Invented, with example domains only. */
export const ordinaryEmail: Reported = {
  ...parcel,
  replyTo: 'parcel@collect.example.net',
  link: 'https://parcel.example.com/track/4711',
  attachment: 'label.pdf',
  findings: [
    {
      number: 1,
      state: 'passed',
      spot: 'address',
      summary: 'The signature of the domain is valid',
      place: 'Headers',
      evidence: 'dkim=pass header.d=parcel.example.com',
      why: 'The signature says which domain sent the email. It does not say whether the sender is honest.',
    },
    {
      number: 2,
      state: 'suspicious',
      spot: 'replyTo',
      summary: 'Replies go to another domain',
      place: 'Headers',
      evidence: 'Reply-To: parcel@collect.example.net',
      why: 'An answer would reach somebody else than the sender you see.',
    },
    {
      number: 3,
      state: 'warning',
      spot: 'replyTo',
      summary: 'Nobody in your company has written to this address before',
      place: 'Headers',
      evidence: 'parcel@collect.example.net: 0 emails in 12 months',
      why: 'A first contact is normal for a new supplier. Here it comes with a request to act at once.',
    },
    {
      number: 4,
      state: 'suspicious',
      spot: 'link',
      summary: 'The link leads to a page that asks for a password',
      place: 'Links',
      evidence: 'https://parcel.example.com/track/4711',
      why: 'Nobody needs a password to follow a parcel. What people type there reaches the sender.',
    },
    {
      number: 5,
      state: 'passed',
      spot: 'attachment',
      summary: 'The attachment holds no program',
      place: 'Attachments',
      evidence: 'label.pdf: 1 page, no scripts',
      why: 'The file cannot start anything. Its text can still ask for something it should not.',
    },
    {
      number: 6,
      state: 'warning',
      summary: 'Twelve people in your company got the same email',
      evidence: '12 emails between 09:10 and 09:14',
      why: 'The other copies need the same decision.',
    },
  ],
}

/* The backend sends the coded domain, because the Cyrillic letter looks the same as the Latin one. */
const coded = 'xn--exmple-4nf.com'
const file = hostile.attachments[0] ?? ''

export const hostileEmail: Reported = {
  ...hostile,
  replyTo: hostile.address,
  link: hostile.links[0] ?? '',
  attachment: file,
  findings: [
    {
      number: 1,
      state: 'suspicious',
      spot: 'sender',
      summary: `The sender calls itself "${hostile.sender}"`,
      place: 'Headers',
      evidence: `From: ${hostile.sender}`,
      why: 'The name poses as Minerva. Minerva never asks for anything by email.',
    },
    {
      number: 2,
      state: 'suspicious',
      spot: 'address',
      summary: 'The address imitates another domain with a letter from a different alphabet',
      place: 'Headers',
      evidence: `support@${coded}`,
      why: 'The two addresses look the same and belong to different people.',
    },
    {
      number: 3,
      state: 'passed',
      spot: 'replyTo',
      summary: 'Replies go to the address of the sender',
      place: 'Headers',
      evidence: `Reply-To: support@${coded}`,
      why: 'This is usual. It does not say whether the sender is honest.',
    },
    {
      number: 4,
      state: 'suspicious',
      spot: 'link',
      summary: 'The text before the @ sign poses as the real address',
      place: 'Links',
      evidence: `https://login.example.com@${coded}/reset`,
      why: 'A browser opens what stands after the @ sign.',
    },
    {
      number: 5,
      state: 'suspicious',
      spot: 'attachment',
      summary: `The name ${file} hides that this is a program`,
      place: 'Attachments',
      evidence: file,
      why: 'A hidden character turns the end of the name around, so a program looks like a document.',
    },
    {
      number: 6,
      state: 'warning',
      summary: 'Nobody in your company has had an email from this sender before',
      evidence: '0 emails in 12 months',
      why: 'A first contact is normal for a new supplier. It is a reason to look twice.',
    },
  ],
}

const states: Record<FindingState, { label: string; variant: BadgeVariant }> = {
  suspicious: { label: 'Suspicious', variant: 'suspicious' },
  warning: { label: 'Warning', variant: 'warning' },
  passed: { label: 'Check passed', variant: 'outline' },
}

type Show = (number: number, event: MouseEvent<HTMLButtonElement>) => void

/**
 * One value inside an edge, which quotes the email. The markers stand outside of it, because an email
 * could draw a button that looks the same.
 */
function Quoted({ name, findings, onShow, children }: { name: string; findings: readonly FullFinding[]; onShow: Show; children: ReactNode }): ReactElement {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_1.5rem] gap-x-3 sm:grid-cols-[minmax(0,1fr)_3.5rem]">
      <DescriptionTerm className="col-start-1 border border-b-0 border-border bg-card px-4 pt-3">{name}</DescriptionTerm>
      <DescriptionDetails className="col-start-1 border border-t-0 border-border bg-card px-4 pt-1 pb-3 @sm:col-start-1 [--behind:var(--card)]">
        {children}
      </DescriptionDetails>
      {findings.length > 0 && (
        <dd className="col-start-2 row-span-2 row-start-1 flex flex-col gap-2 self-center pointer-coarse:gap-5 sm:flex-row">
          {findings.map(({ number, state, summary }) => (
            <FindingMarker key={number} number={number} state={state} summary={summary} onClick={(event) => onShow(number, event)} />
          ))}
        </dd>
      )}
    </div>
  )
}

function ReportedEmail({ email, onShow }: { email: Reported; onShow: Show }): ReactElement {
  const about = (spot: Spot) => ({ findings: email.findings.filter((finding) => finding.spot === spot), onShow })
  return (
    <section aria-labelledby="email" className="flex min-w-0 flex-col gap-4">
      <Heading level={2} size="title" id="email">
        Reported email
      </Heading>
      <dl className="flex flex-col gap-2 font-body text-label">
        <Quoted name="Subject" findings={[]} onShow={onShow}>
          <UntrustedText text={email.subject} />
        </Quoted>
        <Quoted name="Sender" {...about('sender')}>
          <UntrustedText text={email.sender} />
        </Quoted>
        <Quoted name="Address" {...about('address')}>
          <UntrustedEmailAddress address={email.address} />
        </Quoted>
        <Quoted name="Reply address" {...about('replyTo')}>
          <UntrustedEmailAddress address={email.replyTo} />
        </Quoted>
        <Quoted name="Link" {...about('link')}>
          <UntrustedUrl url={email.link} copyable={false} />
        </Quoted>
        <Quoted name="Attachment" {...about('attachment')}>
          <UntrustedText text={email.attachment} />
        </Quoted>
      </dl>
    </section>
  )
}

/** The email beside its findings. A marker and an entry of the list open the same finding. */
export function Findings({ email }: { email: Reported }): ReactElement {
  const [open, setOpen] = useState<number>()
  const heading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const finding = email.findings.find(({ number }) => number === open)
  const show: Show = (number, { currentTarget }) => {
    opener.current = currentTarget
    flushSync(() => setOpen(number))
    heading.current?.focus()
  }
  function goBack(): void {
    flushSync(() => setOpen(undefined))
    opener.current?.focus()
  }
  return (
    <PageFrame current="/inspect" trail={{ label: 'Inspect', href: '/inspect', here: 'Findings' }}>
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Findings of an email
        </Heading>
        <Text className="text-muted-foreground">Each number stands beside what it is about. Press one to read more.</Text>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <ReportedEmail email={email} onShow={show} />
        {/* The list stays in the page, so the focus finds its way back to the same entry. */}
        <section aria-labelledby="findings" hidden={finding !== undefined} className="min-w-0">
          <Heading level={2} size="title" id="findings" className="mb-4">
            What Minerva found
          </Heading>
          <FindingList aria-labelledby="findings" findings={email.findings} onSelect={show} empty="Minerva has no findings yet." />
        </section>
        {finding && (
          <section aria-labelledby="finding" className="flex min-w-0 flex-col items-start gap-4">
            <Button variant="secondary" onClick={goBack}>
              <ArrowLeftIcon size={16} />
              All findings
            </Button>
            <div className="flex items-center gap-3">
              <FindingMarker number={finding.number} state={finding.state} />
              <Badge variant={states[finding.state].variant}>{states[finding.state].label}</Badge>
            </div>
            <Heading level={2} size="title" id="finding" ref={heading} tabIndex={-1} className="wrap-anywhere">
              <span className="sr-only">Finding {finding.number}: </span>
              <UntrustedText text={finding.summary} />
            </Heading>
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>Found in</DescriptionTerm>
                <DescriptionDetails>{finding.place === undefined ? 'No single place in the email' : <UntrustedText text={finding.place} />}</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Evidence</DescriptionTerm>
                <DescriptionDetails>
                  <Code>
                    <UntrustedText text={finding.evidence} className="wrap-anywhere" />
                  </Code>
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Why it matters</DescriptionTerm>
                <DescriptionDetails>
                  <UntrustedText text={finding.why} />
                </DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>
          </section>
        )}
      </div>
    </PageFrame>
  )
}
