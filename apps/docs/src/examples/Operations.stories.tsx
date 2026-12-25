import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from 'minerva-ui-lib/components/drawer'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from 'minerva-ui-lib/components/pagination'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import { UntrustedText } from 'minerva-ui-lib/security'
import { type ReactElement, useState } from 'react'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onMidnight, onPaper, PageFrame, viewParameters } from '../views/frame.tsx'

/* An application page: a ruled table, a dialog with a hard shadow, and a drawer. All data is invented. */
const meta = preview.meta({ title: 'Examples/Report log', parameters: viewParameters })

interface Report {
  id: string
  subject: string
  team: string
  state: { label: string; variant: BadgeVariant }
  time: string
}

const reports: readonly Report[] = [
  { id: 'RP-2401', subject: 'Your parcel is waiting', team: 'Finance', state: { label: 'Suspicious', variant: 'suspicious' }, time: '08:42' },
  { id: 'RP-2400', subject: 'Your new salary statement', team: 'Sales', state: { label: 'Waiting', variant: 'warning' }, time: '08:36' },
  { id: 'RP-2399', subject: 'Invitation: budget review', team: 'Support', state: { label: 'Check failed', variant: 'error' }, time: '08:21' },
  { id: 'RP-2398', subject: 'News from the canteen', team: 'Finance', state: { label: 'Released', variant: 'success' }, time: '08:14' },
  { id: 'RP-2397', subject: 'Password expires today', team: 'Logistics', state: { label: 'Checking', variant: 'info' }, time: '07:55' },
]

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0)

const teams = [
  { name: 'Finance', note: '2 suspicious', reports: 192 },
  { name: 'Sales', note: '1 waiting', reports: 90 },
  { name: 'Support', note: 'Nothing open', reports: 130 },
]

function Teams(): ReactElement {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="secondary" />}>By team</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <EyebrowPill>This week</EyebrowPill>
          <DrawerTitle className="text-quote">Reports by team</DrawerTitle>
        </DrawerHeader>
        <ul className="-mx-6 -mt-4 flex list-none flex-col">
          {teams.map((team, index) => (
            <li key={team.name} className="flex items-start gap-4 border-b border-border px-6 py-5">
              <span aria-hidden="true" className="flex size-12 shrink-0 items-end p-1 font-mono text-caption ring-1 ring-border ring-inset">
                /0{index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <Text className="font-bold">{team.name}</Text>
                <Text size="label" className="text-muted-foreground">
                  {team.note}
                </Text>
              </div>
              <span className="font-mono text-mono">{team.reports}</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <div className="flex items-baseline justify-between gap-4 pb-2">
            <Text className="font-bold">Total</Text>
            <Text size="quote">{sum(teams.map((team) => team.reports))}</Text>
          </div>
          <DrawerClose render={<Button />}>Back to the log</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function Release({ count, onRelease }: { count: number; onRelease: () => void }): ReactElement {
  return (
    <Dialog>
      <DialogTrigger render={<Button />} disabled={count === 0}>
        Release
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <EyebrowPill>Confirm</EyebrowPill>
          <DialogTitle className="text-quote">{count === 1 ? 'Release this email?' : `Release ${count} emails?`}</DialogTitle>
          <DialogDescription>
            {count === 1 ? 'It moves' : 'They move'} from <strong className="text-foreground">Quarantine</strong> to the{' '}
            <strong className="text-foreground">inbox</strong> of everyone who received {count === 1 ? 'it' : 'them'}. You can undo this for 30 seconds.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />} onClick={onRelease}>
            Release
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Log(): ReactElement {
  const [chosen, setChosen] = useState<readonly string[]>(['RP-2401'])
  const all = chosen.length === reports.length
  return (
    <PageFrame current="/quarantine" width="full">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <EyebrowPill>Today</EyebrowPill>
          <Heading level={1}>Report log</Heading>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Teams />
          <Release count={chosen.length} onRelease={() => setChosen([])} />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <Table aria-label="Reports" className="min-w-3xl">
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  aria-label="All reports"
                  checked={all}
                  indeterminate={chosen.length > 0 && !all}
                  onCheckedChange={(checked) => setChosen(checked ? reports.map(({ id }) => id) : [])}
                />
              </TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Team</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-end">When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map(({ id, subject, team, state, time }) => (
              <TableRow key={id} data-selected={chosen.includes(id)}>
                <TableCell>
                  <Checkbox
                    aria-label={id}
                    checked={chosen.includes(id)}
                    onCheckedChange={(checked) => setChosen(checked ? [...chosen, id] : chosen.filter((other) => other !== id))}
                  />
                </TableCell>
                <TableCell className="font-mono text-mono whitespace-nowrap">{id}</TableCell>
                <TableCell>
                  <UntrustedText text={subject} maxLength={80} />
                </TableCell>
                <TableCell>{team}</TableCell>
                <TableCell>
                  <Badge variant={state.variant}>{state.label}</Badge>
                </TableCell>
                <TableCell className="text-end font-mono text-mono whitespace-nowrap">{time} UTC</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Text size="label" className="font-mono">
            1–5 of 412
          </Text>
          <Pagination className="w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="/reports?page=0" />
              </PaginationItem>
              {[1, 2, 3].map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink href={`/reports?page=${page}`} isActive={page === 1}>
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext href="/reports?page=2" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </PageFrame>
  )
}

const release = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('button', { name: 'Release' }))
  const dialog = await screen.findByRole('dialog', { name: 'Release this email?' })
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe('1'))
}
const byTeam = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('button', { name: 'By team' }))
  await expect(await screen.findByRole('dialog', { name: 'Reports by team' })).toHaveTextContent('412')
}

export const Light = meta.story({ globals: onPaper.wide, render: () => <Log />, play: () => expectView(1280) })
export const Dark = meta.story({ globals: onMidnight.wide, render: () => <Log />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Log />, play: () => expectView(320) })
export const ConfirmLight = meta.story({ name: 'Confirm, light', globals: onPaper.wide, render: () => <Log />, play: release })
export const ConfirmDark = meta.story({ name: 'Confirm, dark', globals: onMidnight.wide, render: () => <Log />, play: release })
export const DrawerLight = meta.story({ name: 'Drawer, light', globals: onPaper.wide, render: () => <Log />, play: byTeam })
export const DrawerDark = meta.story({ name: 'Drawer, dark', globals: onMidnight.wide, render: () => <Log />, play: byTeam })
