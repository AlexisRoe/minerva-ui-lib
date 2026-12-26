import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Code } from 'minerva-ui-lib/components/code'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { EventList } from 'minerva-ui-lib/components/event-list'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { type ReactElement, type ReactNode, type RefObject, useRef, useState } from 'react'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, PageFrame, viewParameters } from '../../views/frame.tsx'

/* What an integration may do, what Minerva uses, and whether it works. In an app, the backend sends all of it. */
const meta = preview.meta({ title: 'Patterns/Screens/Integration', parameters: { grounds: ['paper', 'night'], ...viewParameters } })

const permissions: readonly { does: string; uses: string; allows: string; scope: string; state: { label: string; variant: BadgeVariant } }[] = [
  {
    does: 'Read reported emails',
    uses: 'Reading the emails that somebody reported, and no others.',
    allows: 'Reading every email in every mailbox.',
    scope: 'Mail.Read',
    state: { label: 'Approved', variant: 'success' },
  },
  {
    does: 'Move an email to quarantine, and back',
    uses: 'Moving one email, after an administrator decided it.',
    allows: 'Changing and deleting emails in every mailbox.',
    scope: 'Mail.ReadWrite',
    state: { label: 'Waits for approval', variant: 'warning' },
  },
  {
    does: 'See who belongs to which team',
    uses: 'Showing results by team, never by person.',
    allows: 'Reading all groups and their members.',
    scope: 'GroupMember.Read.All',
    state: { label: 'Approved', variant: 'success' },
  },
]

const connection = [
  { term: 'Last report', details: 'Today, 09:12 UTC' },
  { term: 'Last check', details: 'Today, 09:15 UTC. Microsoft answered.' },
  { term: 'Mailboxes', details: 'All 84 mailboxes' },
]

const history = [
  { id: '3', at: '2026-12-24T15:20:00Z', who: 'Minerva', what: 'asked for one more permission' },
  { id: '2', at: '2026-12-12T09:05:00Z', what: 'The connection stopped for four minutes', detail: 'Minerva fetched the missed reports.' },
  { id: '1', at: '2026-12-03T11:48:00Z', who: 'Alex Winter', what: 'connected Microsoft 365' },
]

function Part({ id, title, text, children }: { id: string; title: string; text?: string; children: ReactNode }): ReactElement {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 border-t border-border pt-6">
      <div className="flex flex-col gap-1">
        <Heading level={2} size="title" id={id}>
          {title}
        </Heading>
        {text && <Text className="text-muted-foreground">{text}</Text>}
      </div>
      {children}
    </section>
  )
}

/** What a permission is used for beside what it would allow. The names stand above the values, and on a phone the three stand under each other. */
function Permission({ does, uses, allows, scope, state }: (typeof permissions)[number]): ReactElement {
  const facts = [
    { term: 'Minerva uses it for', details: uses },
    { term: 'It would allow', details: allows },
    { term: 'Name at Microsoft', details: <Code>{scope}</Code> },
  ]
  return (
    <li className="flex flex-col items-start gap-3 border-b border-border py-5">
      <Badge variant={state.variant}>{state.label}</Badge>
      <Heading level={3} size="lead">
        {does}
      </Heading>
      <DescriptionList className="grid gap-4 md:grid-cols-3">
        {facts.map(({ term, details }) => (
          <DescriptionItem key={term} className="content-start border-0 py-0 @sm:grid-cols-1">
            <DescriptionTerm>{term}</DescriptionTerm>
            <DescriptionDetails className="@sm:col-start-1">{details}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </li>
  )
}

function Disconnect({ finalFocus, onDisconnect }: { finalFocus: RefObject<HTMLElement | null>; onDisconnect: () => void }): ReactElement {
  const done = useRef(false)
  return (
    <Dialog variant="alert">
      <DialogTrigger render={<Button variant="secondary" className="self-start" />}>Disconnect…</DialogTrigger>
      {/* The button that opened it goes away once it is done. */}
      <DialogContent finalFocus={() => (done.current ? finalFocus.current : true)}>
        <DialogHeader>
          <DialogTitle>Disconnect Microsoft 365?</DialogTitle>
          <DialogDescription>
            New reports no longer arrive. Reports that are already in Minerva stay. Emails in quarantine stay there. The approval at Microsoft stays until you
            remove it there.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Stay connected</DialogClose>
          <DialogClose
            render={<Button variant="destructive" />}
            onClick={() => {
              done.current = true
              onDisconnect()
            }}
          >
            Disconnect
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function IntegrationPage(): ReactElement {
  const [connected, setConnected] = useState(true)
  const title = useRef<HTMLHeadingElement>(null)
  return (
    <PageFrame current="/settings/integrations" trail={{ label: 'Integrations', href: '/settings/integrations', here: 'Microsoft 365' }}>
      <div className="flex flex-col items-start gap-3">
        {connected ? <Badge variant="warning">Approval missing</Badge> : <Badge variant="outline">Disconnected</Badge>}
        <Heading level={1} size="h3" ref={title} tabIndex={-1}>
          Microsoft 365
        </Heading>
        <Text role="status">
          {connected ? 'Reports arrive. Minerva cannot move emails to quarantine yet.' : 'New reports no longer arrive. What is already here stays.'}
        </Text>
      </div>
      {connected && (
        <Alert variant="warning" role="note">
          <AlertTitle>One permission waits for approval</AlertTitle>
          <AlertDescription>
            You leave Minerva and approve it at Microsoft. You need the role Privileged Role Administrator. Nothing changes if you stop halfway.
          </AlertDescription>
          <AlertAction>
            <Button variant="primary">Approve at Microsoft</Button>
          </AlertAction>
        </Alert>
      )}
      <Part id="permissions" title="What Minerva may do" text="Microsoft's permissions are often wider than what Minerva uses. Both are shown here.">
        <ul className="flex list-none flex-col border-t-2 border-border">
          {permissions.map((permission) => (
            <Permission key={permission.scope} {...permission} />
          ))}
        </ul>
        <Text>
          <strong>Minerva does not ask for more.</strong> It cannot send emails for anyone, read calendars or change passwords.
        </Text>
      </Part>
      {connected && (
        <Part id="connection" title="Is it working?">
          <DescriptionList>
            {connection.map(({ term, details }) => (
              <DescriptionItem key={term}>
                <DescriptionTerm>{term}</DescriptionTerm>
                <DescriptionDetails>{details}</DescriptionDetails>
              </DescriptionItem>
            ))}
          </DescriptionList>
        </Part>
      )}
      <Part id="history" title="What happened" text="Times are in UTC.">
        <EventList level={3} events={history} timeZone="UTC" today="2026-12-24" />
      </Part>
      {connected && (
        <Part id="disconnect" title="Disconnect" text="Minerva stops receiving reports. What is already here stays.">
          <Disconnect finalFocus={title} onDisconnect={() => setConnected(false)} />
        </Part>
      )}
    </PageFrame>
  )
}

/** Where the three facts of the first permission stand. */
const facts = (): DOMRect[] =>
  ['Minerva uses it for', 'It would allow', 'Name at Microsoft'].map((name) => (screen.getAllByText(name)[0] as Element).getBoundingClientRect())

/**
 * What may this connection do, and does it work? For the page of one integration. The state and the next step come first,
 * then each permission in plain words: what Minerva uses it for beside what it would allow. The history stands below.
 */
export const Wide = meta.story({
  name: 'At 1280px',
  globals: atWidth.wide,
  render: () => <IntegrationPage />,
  play: async () => {
    const [uses, allows, name] = facts()
    await expect(allows?.top).toBe(uses?.top)
    await expect(name?.top).toBe(uses?.top)
    await expect(allows?.left).toBeGreaterThan(uses?.right ?? 0)
    await expect(screen.getByRole('list', { name: 'Today, December 24' })).toHaveTextContent('Minerva asked for one more permission')
    await expectView(1280)
  },
})

export const Narrow = meta.story({
  name: 'At 320px',
  globals: atWidth.narrow,
  render: () => <IntegrationPage />,
  play: async () => {
    const [uses, allows, name] = facts()
    await expect(allows?.left).toBe(uses?.left)
    await expect(allows?.top).toBeGreaterThan(uses?.bottom ?? 0)
    await expect(name?.top).toBeGreaterThan(allows?.bottom ?? 0)
    await expectView(320)
  },
})

/** With the keyboard only. The first answer keeps the connection. */
export const AsksFirst = meta.story({
  name: 'Disconnect asks first',
  globals: atWidth.wide,
  render: () => <IntegrationPage />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Disconnect…' })
    const open = async (): Promise<HTMLElement> => {
      trigger.focus()
      await userEvent.keyboard('{Enter}')
      return screen.findByRole('alertdialog', { name: 'Disconnect Microsoft 365?' })
    }
    const dialog = await open()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Stay connected' })).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
    await expect(canvas.getByText(/^Reports arrive\./)).toBeVisible()

    await open()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Stay connected' })).toHaveFocus())
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Microsoft 365' })).toHaveFocus())
    await expect(canvas.getByText('Disconnected')).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Disconnect…' })).toBeNull()
  },
})

export const Dark = meta.story({ name: 'Dark', globals: onMidnight.wide, render: () => <IntegrationPage />, play: () => expectView(1280) })
