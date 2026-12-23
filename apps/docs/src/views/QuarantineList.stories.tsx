import { useQuery } from '@tanstack/react-query'
import { MinervaProviders } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { Skeleton } from 'minerva-ui-lib/components/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { InboxIcon } from 'minerva-ui-lib/icons'
import { createQueryClient } from 'minerva-ui-lib/query'
import { UntrustedEmailAddress, UntrustedText } from 'minerva-ui-lib/security'
import { useState } from 'react'
import { expect, screen, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { type Email, expectView, onPaper, PageFrame, quarantined, viewParameters } from './frame.tsx'

const meta = preview.meta({ title: 'Views/Quarantine list (concept)', parameters: { grounds: ['paper'], ...viewParameters } })

const reasons = [
  { value: 'all', label: 'All reasons' },
  { value: 'Sender', label: 'Sender' },
  { value: 'Links', label: 'Links' },
  { value: 'Attachment', label: 'Attachment' },
]

function Empty({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return (
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateMedia>
          <InboxIcon size={20} />
        </EmptyStateMedia>
        <EmptyStateTitle render={(props) => <h2 {...props} />}>{filtered ? 'No emails match this filter' : 'No emails in quarantine'}</EmptyStateTitle>
        <EmptyStateDescription>
          {filtered ? 'Try another word, or show all reasons.' : 'Emails appear here when somebody puts them in quarantine.'}
        </EmptyStateDescription>
      </EmptyStateHeader>
      {filtered && (
        <EmptyStateContent>
          <Button onClick={onClear}>Clear filter</Button>
        </EmptyStateContent>
      )}
    </EmptyState>
  )
}

function Loading() {
  return (
    <div role="status" className="flex flex-col gap-3 p-6">
      <Text size="label">Loading emails</Text>
      {['one', 'two', 'three'].map((row) => (
        <Skeleton key={row} className="h-9" />
      ))}
    </div>
  )
}

function List({ load }: { load: () => Promise<readonly Email[]> }) {
  const [words, setWords] = useState('')
  const [reason, setReason] = useState<string | null>('all')
  const { data } = useQuery({ queryKey: ['quarantine'], queryFn: load })
  const wanted = words.trim().toLowerCase()
  const shown = data?.filter(
    (email) => (reason === 'all' || email.reason === reason) && `${email.subject} ${email.sender} ${email.address}`.toLowerCase().includes(wanted),
  )
  const clear = (): void => {
    setWords('')
    setReason('all')
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Quarantine
        </Heading>
        <Text>Nobody can open these emails until you release them.</Text>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <SearchField aria-label="Search emails" value={words} onValueChange={setWords} className="w-full sm:w-72" />
        <Select items={reasons} value={reason} onValueChange={setReason}>
          <SelectTrigger aria-label="Reason" className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {reasons.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-xl bg-card shadow-card">
        {!shown && <Loading />}
        {shown?.length === 0 && <Empty filtered={(data?.length ?? 0) > 0} onClear={clear} />}
        {shown && shown.length > 0 && (
          <div className="p-4">
            <Table aria-label="Emails in quarantine" className="min-w-xl">
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Sender</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Decision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((email) => (
                  <TableRow key={email.id}>
                    <TableCell>
                      <UntrustedText text={email.subject} maxLength={80} />
                    </TableCell>
                    <TableCell className="wrap-anywhere">
                      <UntrustedEmailAddress address={email.address} maxLength={80} />
                    </TableCell>
                    <TableCell>{email.reason}</TableCell>
                    <TableCell>
                      {/* Named by its number: the subject is the attacker's text. */}
                      <Link href={`/quarantine/${email.id}`}>Review {email.id}</Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </>
  )
}

/** The real query client, with data from memory. */
function View({ load = () => Promise.resolve(quarantined) }: { load?: () => Promise<readonly Email[]> }) {
  const [client] = useState(() => createQueryClient())
  return (
    <MinervaProviders queryClient={client} toast={false} errorBoundary={false}>
      <PageFrame current="Respond" report={false}>
        <List load={load} />
      </PageFrame>
    </MinervaProviders>
  )
}

const listed = async (width: 320 | 1280): Promise<void> => {
  await expect(await screen.findByRole('table', { name: 'Emails in quarantine' })).toBeVisible()
  await expectView(width)
}

export const Wide = meta.story({ name: 'At 1280px', globals: onPaper.wide, render: () => <View />, play: () => listed(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <View />, play: () => listed(320) })

export const Filtered = meta.story({
  name: 'Filter, find nothing, clear',
  globals: onPaper.wide,
  render: () => <View />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await listed(1280)
    const search = canvas.getByRole('searchbox', { name: 'Search emails' })
    await userEvent.type(search, 'parcel')
    await expect(canvas.getAllByRole('link', { name: /^Review/ })).toHaveLength(1)
    await userEvent.type(search, ' nothing')
    await expect(canvas.getByRole('heading', { name: 'No emails match this filter' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Clear filter' }))
    await expect(canvas.getAllByRole('link', { name: /^Review/ })).toHaveLength(quarantined.length)
  },
})

const empty = async (width: 320 | 1280): Promise<void> => {
  await expect(await screen.findByRole('heading', { name: 'No emails in quarantine' })).toBeVisible()
  await expectView(width)
}
const nothing = (): Promise<readonly Email[]> => Promise.resolve([])
export const EmptyWide = meta.story({ name: 'Empty at 1280px', globals: onPaper.wide, render: () => <View load={nothing} />, play: () => empty(1280) })
export const EmptyNarrow = meta.story({ name: 'Empty at 320px', globals: onPaper.narrow, render: () => <View load={nothing} />, play: () => empty(320) })

const loading = async (width: 320 | 1280): Promise<void> => {
  await expect(screen.getByText('Loading emails')).toBeVisible()
  await expectView(width)
}
const never = (): Promise<readonly Email[]> => new Promise(() => undefined)
export const LoadingWide = meta.story({ name: 'Loading at 1280px', globals: onPaper.wide, render: () => <View load={never} />, play: () => loading(1280) })
export const LoadingNarrow = meta.story({ name: 'Loading at 320px', globals: onPaper.narrow, render: () => <View load={never} />, play: () => loading(320) })
