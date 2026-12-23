import { useGround } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { Card } from 'minerva-ui-lib/components/card'
import { Code } from 'minerva-ui-lib/components/code'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
import { UntrustedText } from 'minerva-ui-lib/security'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { type Email, expectView, hostile, onMidnight, PageFrame, parcel, useUndoToast, viewParameters } from './frame.tsx'

const meta = preview.meta({ title: 'Views/Inspect an email', parameters: { grounds: ['night'], ...viewParameters } })

interface Finding {
  label: string
  finding: string
  detail?: string | undefined
}

const parcelFindings: Finding[] = [
  { label: 'Sender', finding: 'Nobody in your company has had an email from this address before.', detail: `From: ${parcel.address}` },
  { label: 'Links', finding: 'The link leads to a page that asks for a password.', detail: parcel.links[0] },
  { label: 'Attachment', finding: 'There is no attachment.' },
]

/* Findings come from the backend, which judges addresses (ADR 0026). It sends the coded host, because the
   Cyrillic letter looks the same as the Latin one. */
const coded = 'xn--exmple-4nf.com'
const hostileFindings: Finding[] = [
  { label: 'Sender', finding: 'The address imitates another domain with a letter from a different alphabet.', detail: `support@${coded}` },
  { label: 'Links', finding: 'The text before the @ sign poses as the real address.', detail: `https://login.example.com@${coded}/reset` },
  { label: 'Attachment', finding: 'The file name hides that this is a program.', detail: hostile.attachments[0] },
]

type State = 'waiting' | 'quarantined' | 'safe'
const states: Record<State, string> = {
  waiting: 'Waiting for your decision.',
  quarantined: 'In quarantine. Nobody can open it.',
  safe: 'Marked as safe. It stays in the inbox.',
}

function Decision({ email, findings }: { email: Email; findings: Finding[] }) {
  const [state, setState] = useState<State>('waiting')
  const showUndo = useUndoToast()
  function decide(next: State, title: string): void {
    const before = state
    setState(next)
    showUndo(title, states[next], () => setState(before))
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Inspect an email
        </Heading>
        <Text className="text-muted-foreground">One person reported it. Minerva found three things to look at.</Text>
      </div>
      <div className="grid gap-12 lg:grid-cols-2">
        <EmailSummaryCard {...email} />
        <Card className="gap-6 px-6">
          <Heading level={2} size="title">
            What Minerva found
          </Heading>
          <DescriptionList>
            {findings.map(({ label, finding, detail }) => (
              <DescriptionItem key={label}>
                <DescriptionTerm>{label}</DescriptionTerm>
                <DescriptionDetails className="flex flex-col gap-1">
                  {finding}
                  {/* It quotes the email, so it is hostile until proven otherwise. */}
                  {detail !== undefined && (
                    <span>
                      <Code>
                        <UntrustedText text={detail} className="wrap-anywhere" />
                      </Code>
                    </span>
                  )}
                </DescriptionDetails>
              </DescriptionItem>
            ))}
          </DescriptionList>
          <Text>Suspicious. We suggest quarantine, because the sender is not who the email says.</Text>
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={() => decide('quarantined', 'Email quarantined')}>Quarantine email</Button>
            <Button variant="secondary" onClick={() => decide('safe', 'Email marked as safe')}>
              Mark as safe
            </Button>
          </div>
          <Text role="status" size="label">
            {states[state]}
          </Text>
        </Card>
      </div>
    </>
  )
}

function View({ hostile: isHostile = false }: { hostile?: boolean }) {
  useGround('night')
  return (
    <PageFrame current="Inspect" report={false}>
      <Decision email={isHostile ? hostile : parcel} findings={isHostile ? hostileFindings : parcelFindings} />
    </PageFrame>
  )
}

export const Wide = meta.story({ name: 'At 1280px', globals: onMidnight.wide, render: () => <View />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onMidnight.narrow, render: () => <View />, play: () => expectView(320) })

/** Quarantine, then take it back. */
export const Undo = meta.story({
  name: 'Quarantine and undo',
  globals: onMidnight.wide,
  render: () => <View />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Quarantine email' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('In quarantine.')
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('Waiting for your decision.')
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull())
  },
})

/** Bidirectional characters, a look-alike domain, and markup that poses as Minerva's own button. */
const contained = (width: 320 | 1280) =>
  async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    const email = within(canvasElement).getByRole('region', { name: 'Reported email' })
    await expect(email.querySelectorAll('img, a, button, script')).toHaveLength(0)
    await expect(within(email).getByText('U+202E')).toBeVisible()
    await expect(within(email).getAllByText('xn--exmple-4nf.com')).toHaveLength(2)
    await expect(within(email).getByText(/<img src=x/)).toBeVisible()
    await expect(within(canvasElement).getByText(`support@${coded}`)).toBeVisible()
    // The only button of this name is Minerva's.
    await expect(screen.getAllByRole('button', { name: 'Mark as safe' })).toHaveLength(1)
    await expectView(width)
  }

export const Hostile = meta.story({ name: 'Hostile email', globals: onMidnight.wide, render: () => <View hostile />, play: contained(1280) })
export const HostileNarrow = meta.story({ name: 'Hostile email at 320px', globals: onMidnight.narrow, render: () => <View hostile />, play: contained(320) })
