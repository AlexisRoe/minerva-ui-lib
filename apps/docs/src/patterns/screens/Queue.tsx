import { ActionBar, ActionBarActions, ActionBarDescription, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { UntrustedText } from 'minerva-ui-lib/security'
import { type ReactElement, useRef, useState } from 'react'
import { PageFrame, useUndoToast } from '../../views/frame.tsx'

/** Emails that are so similar that one decision counts for all of them. The server groups them and gives the reason. */
interface Group {
  /** Minerva's own number. It names the row, because the subject is the attacker's text. */
  id: string
  subject: string
  copies: number
  teams: number
  state: { label: string; variant: BadgeVariant }
  why: string
  when: string
  /** Whether it belongs to the view "Links this week". */
  link: boolean
}
const suspicious = { label: 'Suspicious', variant: 'suspicious' } as const
const waiting = { label: 'Waiting', variant: 'warning' } as const

/* All invented. */
export const reported: readonly [Group, Group, Group, ...Group[]] = [
  { id: '4711', subject: 'Your parcel is waiting', copies: 14, teams: 3, state: suspicious, why: 'The link asks for a password', when: '10:42', link: true },
  { id: '4715', subject: 'Your parcel is still waiting', copies: 6, teams: 2, state: suspicious, why: 'Same link as 4711', when: '10:31', link: true },
  { id: '4713', subject: 'Your new salary statement', copies: 2, teams: 1, state: suspicious, why: 'The attachment is a program', when: '09:58', link: false },
  { id: '4714', subject: 'Invitation: budget review', copies: 1, teams: 1, state: waiting, why: 'New sender', when: '09:12', link: false },
  { id: '4709', subject: 'News from the canteen', copies: 1, teams: 1, state: waiting, why: 'Nothing found', when: '08:14', link: false },
]

const emails = (count: number): string => (count === 1 ? '1 email' : `${count} emails`)
const copiesOf = (groups: readonly Group[]): number => groups.reduce((sum, { copies }) => sum + copies, 0)
function decisions(count: number): string {
  if (count === 0) return 'No decisions wait for you'
  return count === 1 ? '1 decision waits for you' : `${count} decisions wait for you`
}

interface State {
  groups: readonly Group[]
  chosen: readonly string[]
  /** An action worked for all emails but one: the row that is left, and what the action was for. */
  failed?: { group: Group; all: readonly Group[] } | undefined
}

/** Takes the chosen groups off the page. If one mailbox does not answer, one email of the first group stays. */
function without(state: State, gone: readonly Group[], silent = false): State {
  const [first] = gone
  if (first && silent) {
    const group = { ...first, copies: 1, teams: 1, why: 'The mailbox did not answer' }
    const groups = state.groups.flatMap((other) => (other === first ? [group] : gone.includes(other) ? [] : [other]))
    return { groups, chosen: [], failed: { group, all: gone } }
  }
  const open = state.failed && !gone.includes(state.failed.group)
  return { groups: state.groups.filter((group) => !gone.includes(group)), chosen: [], failed: open ? state.failed : undefined }
}

/** Undo: brings these groups back to their places, and chooses them. What was decided since then stays decided. */
function withAgain(state: State, back: readonly Group[], order: readonly string[]): State {
  const ids = back.map(({ id }) => id)
  const groups = [...state.groups.filter(({ id }) => !ids.includes(id)), ...back].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  return { ...state, groups, chosen: ids }
}

function Rows({
  groups,
  chosen,
  onChange,
}: {
  groups: readonly Group[]
  chosen: readonly Group[]
  onChange: (id: string | 'all', on: boolean) => void
}): ReactElement {
  const all = chosen.length === groups.length
  return (
    <Table aria-label="Reported emails, similar ones together">
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox aria-label="All on this page" checked={all} indeterminate={chosen.length > 0 && !all} onCheckedChange={(on) => onChange('all', on)} />
          </TableHead>
          <TableHead>Email</TableHead>
          <TableHead className="max-md:hidden">Why</TableHead>
          <TableHead className="text-end max-md:hidden">Copies</TableHead>
          <TableHead className="max-sm:hidden">State</TableHead>
          <TableHead className="text-end max-md:hidden">Reported</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((group) => {
          const { id, subject, copies, teams, state, why, when } = group
          return (
            <TableRow key={id} data-selected={chosen.includes(group)}>
              <TableCell className="align-top">
                <Checkbox aria-label={`Select ${id}`} checked={chosen.includes(group)} onCheckedChange={(on) => onChange(id, on)} />
              </TableCell>
              <TableCell>
                <div className="flex flex-col items-start gap-1">
                  <UntrustedText text={subject} maxLength={80} className="wrap-anywhere" />
                  <Link href={`/inspect/${id}`}>Review {id}</Link>
                  {/* On a phone the other columns stand here. */}
                  <span className="flex flex-col items-start gap-1 md:hidden">
                    <span>{why}</span>
                    <span>
                      {emails(copies)}, {when}
                    </span>
                    <Badge variant={state.variant} className="sm:hidden">
                      {state.label}
                    </Badge>
                  </span>
                </div>
              </TableCell>
              <TableCell className="align-top max-md:hidden">{why}</TableCell>
              <TableCell className="text-end align-top max-md:hidden">
                <span className="font-mono text-mono">{copies}</span>
                <span className="block whitespace-nowrap">{teams === 1 ? 'in 1 team' : `in ${teams} teams`}</span>
              </TableCell>
              <TableCell className="align-top max-sm:hidden">
                <Badge variant={state.variant}>{state.label}</Badge>
              </TableCell>
              <TableCell className="text-end align-top font-mono text-mono max-md:hidden">{when}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function Nothing({ searched, onClear }: { searched: boolean; onClear: () => void }): ReactElement {
  return (
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateTitle render={(props) => <h2 {...props} />}>{searched ? 'No emails match this search' : 'You are done here'}</EmptyStateTitle>
        <EmptyStateDescription>
          {searched ? 'Try another word, or the number of a report.' : 'New reports appear here as soon as somebody sends one.'}
        </EmptyStateDescription>
      </EmptyStateHeader>
      {searched && (
        <EmptyStateContent>
          <Button onClick={onClear}>Show all emails</Button>
        </EmptyStateContent>
      )}
    </EmptyState>
  )
}

function List({ start, order, mailboxSilent }: { start: State; order: readonly string[]; mailboxSilent: boolean }): ReactElement {
  const [state, setState] = useState(start)
  const [silent, setSilent] = useState(mailboxSilent)
  const [view, setView] = useState('mine')
  const [words, setWords] = useState('')
  const undoable = useUndoToast()
  // The bar and the alert go away with their buttons, so the focus needs a new place.
  const title = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLDivElement>(null)

  const { groups, failed } = state
  const views = [
    { value: 'mine', label: 'Waiting for me', count: groups.length },
    { value: 'links', label: 'Links this week', count: 18 },
    { value: 'all', label: 'All', count: 412 },
  ]
  const total = views.find(({ value }) => value === view)?.count ?? 0
  const wanted = words.trim().toLowerCase()
  const shown = groups.filter(({ id, subject, why, link }) => (view !== 'links' || link) && `${id} ${subject} ${why}`.toLowerCase().includes(wanted))
  // What a search hides is never acted on.
  const chosen = shown.filter(({ id }) => state.chosen.includes(id))

  function choose(id: string | 'all', on: boolean): void {
    const ids = id === 'all' ? shown.map((group) => group.id) : [id]
    const others = state.chosen.filter((other) => !ids.includes(other))
    setState({ ...state, chosen: on ? [...others, ...ids] : others })
  }
  /** Says what happened, and offers to take it back. */
  function report(message: string, detail: string, groups: readonly Group[]): void {
    undoable(message, detail, () => setState((now) => withAgain(now, groups, order)))
  }
  function quarantine(): void {
    setState(without(state, chosen, silent))
    setSilent(false)
    // The alert says it, and stays. A toast is no place for an error.
    if (!silent) report(`${emails(copiesOf(chosen))} moved to quarantine`, 'Nobody can open them now.', chosen)
  }
  function release(): void {
    setState(without(state, chosen))
    report(`${emails(copiesOf(chosen))} released`, 'They are back in the inboxes.', chosen)
  }
  function tryAgain({ group, all }: NonNullable<State['failed']>): void {
    setState(without(state, [group]))
    title.current?.focus()
    report(`All ${copiesOf(all)} emails are in quarantine`, 'Nobody can open them now.', all)
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3" ref={title} tabIndex={-1} className="outline-none">
          {decisions(groups.length)}
        </Heading>
        <Text>Similar emails stand together. One decision counts for all copies.</Text>
      </div>
      {failed && (
        <Alert variant="error">
          <AlertTitle>
            {copiesOf(failed.all) - 1} of {copiesOf(failed.all)} emails are in quarantine
          </AlertTitle>
          <AlertDescription>One stays in an inbox of the team Finance: the mailbox did not answer. The others are done.</AlertDescription>
          <AlertAction>
            <Button variant="secondary" onClick={() => tryAgain(failed)}>
              Try the last one again
            </Button>
          </AlertAction>
        </Alert>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <ToggleGroup aria-label="Views" value={[view]} onValueChange={([next]) => next !== undefined && setView(next)}>
          {views.map(({ value, label, count }) => (
            <ToggleGroupItem key={value} value={value}>
              {label} ({count})
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <SearchField ref={search} aria-label="Search reports" value={words} onValueChange={setWords} className="w-full sm:w-56" />
        <Text size="label" role="status">
          {shown.length < total && `${shown.length} of ${total} shown`}
        </Text>
      </div>
      {shown.length > 0 ? (
        <Rows groups={shown} chosen={chosen} onChange={choose} />
      ) : (
        <Nothing
          searched={wanted !== ''}
          onClear={() => {
            setWords('')
            search.current?.querySelector('input')?.focus()
          }}
        />
      )}
      <ActionBar aria-label="Selected emails" open={chosen.length > 0} finalFocus={title}>
        <ActionBarMessage>
          {chosen.length} of {shown.length} selected, {emails(copiesOf(chosen))}
        </ActionBarMessage>
        <ActionBarDescription>You can undo this for 30 days.</ActionBarDescription>
        <ActionBarActions>
          <Button onClick={quarantine}>Move to quarantine</Button>
          <Button variant="secondary" onClick={release}>
            Release
          </Button>
          <Button variant="ghost" onClick={() => setState({ ...state, chosen: [] })}>
            Clear selection
          </Button>
        </ActionBarActions>
      </ActionBar>
    </>
  )
}

interface QueueProps {
  /** The numbers of the rows that are chosen at first. */
  chosen?: readonly string[]
  /** What waits for a decision. */
  emails?: readonly Group[]
  /** One mailbox does not answer, so the next action fails for one email. */
  mailboxSilent?: boolean
  /** Starts after such an action. */
  partly?: boolean
}

/** A list of decisions, a bar for the chosen rows, and an honest result. */
export function Queue({ chosen = [], emails: groups = reported, mailboxSilent = false, partly = false }: QueueProps): ReactElement {
  const all: State = { groups, chosen }
  const start = partly
    ? without(
        all,
        groups.filter(({ link }) => link),
        true,
      )
    : all
  return (
    <PageFrame current="/inspect" width="full">
      <List start={start} order={groups.map(({ id }) => id)} mailboxSilent={mailboxSilent} />
    </PageFrame>
  )
}
