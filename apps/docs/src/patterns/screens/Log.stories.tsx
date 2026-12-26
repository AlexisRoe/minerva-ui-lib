import { Button } from 'minerva-ui-lib/components/button'
import { EventList, type EventListEvent } from 'minerva-ui-lib/components/event-list'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { type ReactElement, useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, PageFrame, viewParameters } from '../../views/frame.tsx'

/* All people are invented. */
const meta = preview.meta({ title: 'Patterns/Screens/Log', parameters: { grounds: ['paper', 'night'], ...viewParameters } })

const entries: readonly (EventListEvent & { kind: 'person' | 'settings' | 'emails' })[] = [
  {
    id: '9012',
    at: '2026-12-23T10:44:00Z',
    who: 'Robin Sommer',
    what: 'saw who reported 4711',
    detail: 'Reason: The person typed a password and needs help',
    badge: 'Name seen',
    kind: 'person',
  },
  { id: '9011', at: '2026-12-23T10:43:00Z', who: 'Robin Sommer', what: 'moved 20 emails to quarantine', kind: 'emails' },
  {
    id: '9010',
    at: '2026-12-23T09:20:00Z',
    who: 'Kim Berger',
    what: 'changed “Keep reported emails”',
    detail: 'Before: One year. Now: 90 days.',
    kind: 'settings',
  },
  { id: '9009', at: '2026-12-22T16:02:00Z', who: 'Minerva', what: 'deleted 31 emails after 90 days', kind: 'emails' },
  { id: '9008', at: '2026-12-22T14:37:00Z', who: 'Kim Berger', what: 'gave Alex Winter the role Helper', kind: 'settings' },
]
const kinds = [
  { value: 'all', label: 'Everything' },
  { value: 'person', label: 'Names seen' },
  { value: 'settings', label: 'Settings' },
  { value: 'emails', label: 'Emails' },
]

function LogPage(): ReactElement {
  const [kind, setKind] = useState('all')
  const wanted = entries.filter((entry) => kind === 'all' || entry.kind === kind)
  return (
    <PageFrame current="/settings/log" trail={{ label: 'Settings', href: '/settings', here: 'Log' }}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Heading level={1} size="h3">
            Log
          </Heading>
          <Text>What people and Minerva did. Nobody can change it or delete an entry. Times are in UTC.</Text>
        </div>
        <Button variant="secondary">Export as CSV</Button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {/* One is always pressed: pressing it again changes nothing. */}
        <ToggleGroup aria-label="Show" value={[kind]} onValueChange={([next]) => next && setKind(next)} className="flex-wrap">
          {kinds.map(({ value, label }) => (
            <ToggleGroupItem key={value} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Text role="status" size="label">
          {wanted.length === 1 ? '1 entry' : `${wanted.length} entries`}
        </Text>
      </div>
      <EventList events={wanted} timeZone="UTC" today="2026-12-23" />
    </PageFrame>
  )
}

const press = async (...keys: readonly string[]): Promise<void> => {
  for (const key of keys) await userEvent.keyboard(`{${key}}`)
}

/** Filters with the keyboard only. The number of entries is in a status region, so it is read aloud. */
async function filter(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const count = canvas.getByText('5 entries')
  await expect(count).toHaveAttribute('role', 'status')
  await expect(canvas.getAllByRole('listitem').filter((item) => item.dataset.slot === 'event-list-item')).toHaveLength(5)
  canvas.getByRole('button', { name: 'Everything' }).focus()
  await press('ArrowRight', 'Enter')
  await expect(canvas.getByRole('button', { name: 'Names seen' })).toHaveAttribute('aria-pressed', 'true')
  await expect(count).toHaveTextContent('1 entry')
  await expect(canvas.getByText('saw who reported 4711')).toBeVisible()
  await expect(canvas.queryByRole('heading', { name: /^Yesterday/ })).toBeNull()
  await press('ArrowRight', 'Enter')
  await expect(count).toHaveTextContent('2 entries')
  await expect(canvas.getByRole('heading', { name: /^Yesterday/ })).toBeVisible()
  // Pressed again, it stays.
  await press('Enter')
  await expect(count).toHaveTextContent('2 entries')
  await press('ArrowLeft', 'ArrowLeft', 'Enter')
  await expect(count).toHaveTextContent('5 entries')
}

/**
 * Who did what, and when? For a log that people read to follow up on something, not to compare numbers. Each entry is a
 * sentence, the days are headings, and a filter leaves one kind. Looking at a name is an entry too. For rows with the
 * same details, such as reports, take a table.
 */
export const Wide = meta.story({
  name: 'At 1280px',
  globals: atWidth.wide,
  render: () => <LogPage />,
  play: async ({ canvasElement }) => {
    await filter(canvasElement)
    await expectView(1280)
  },
})

export const Narrow = meta.story({
  name: 'At 320px',
  globals: atWidth.narrow,
  render: () => <LogPage />,
  play: async ({ canvasElement }) => {
    await filter(canvasElement)
    await expectView(320)
  },
})

export const Dark = meta.story({ name: 'Dark', globals: onMidnight.wide, render: () => <LogPage />, play: () => expectView(1280) })
