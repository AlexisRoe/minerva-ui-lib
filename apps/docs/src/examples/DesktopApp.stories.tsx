import { Minus } from 'lucide-react'
import { Button } from 'minerva-ui-lib/components/button'
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from 'minerva-ui-lib/components/drawer'
import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Text } from 'minerva-ui-lib/components/text'
import { CalendarIcon, XIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, type ReactNode, useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView } from '../views/frame.tsx'
import { AppShell } from './AppShell.tsx'
import { Conversation, Figures, Lookup } from './chat.tsx'
import { Insights } from './Insights.tsx'
import { footer, groups } from './navigation.ts'
import { Line, useMediaQuery } from './parts.tsx'
import { WeekCalendar } from './WeekCalendar.tsx'

const meta = preview.meta({ title: 'Examples/Desktop app', parameters: { grounds: ['paper'], a11y: { context: 'body' } } })

const weekDays = [
  ['Mon', '4', '3'],
  ['Tue', '3', '2.5'],
  ['Wed', '3', '2.5'],
  ['Thu', '3', '2.5'],
  ['Fri', '2', '2'],
]

function WeekSummary(): ReactElement {
  const [attached, setAttached] = useState(true)
  return (
    <Conversation
      question="Summarize my week"
      context={
        attached && (
          <div className="flex items-center gap-2 py-1 pr-1 pl-3 font-body text-label font-light">
            <CalendarIcon />
            <span className="flex-1">This week (15 meetings)</span>
            <IconButton aria-label="Remove this week from the question" onClick={() => setAttached(false)}>
              <XIcon />
            </IconButton>
          </div>
        )
      }
    >
      <Lookup title="Looked up 1 thing">Your calendar, 2 to 6 November.</Lookup>
      <Text>15 meetings this week, 12.5 hours in all. Monday is the busiest with 4, and Friday is clear after the retro.</Text>
      <Figures label="Meetings by day" columns={['Day', 'Meetings', 'Hours']} rows={weekDays} />
    </Conversation>
  )
}

/** The assistant stands beside the week where there is room, and in a drawer where there is none. */
function CalendarPage(): ReactElement {
  const roomy = useMediaQuery('(min-width: 80rem)')
  const [panel, setPanel] = useState<boolean>()
  const open = panel ?? roomy
  return (
    <div className="flex min-h-full">
      <WeekCalendar
        actions={
          !(open && roomy) && (
            <Button variant="secondary" onClick={() => setPanel(true)}>
              Summarize
            </Button>
          )
        }
      />
      {open && roomy && (
        <aside aria-labelledby="assistant" className="flex w-96 shrink-0 flex-col gap-6 border-l border-border px-4 pt-4">
          <div className="flex items-center justify-between">
            <Heading level={2} size="lead" id="assistant">
              Summarize my week
            </Heading>
            <IconButton aria-label="Close the assistant" onClick={() => setPanel(false)}>
              <Line icon={Minus} />
            </IconButton>
          </div>
          <WeekSummary />
        </aside>
      )}
      {!roomy && (
        <Drawer swipeDirection="right" open={open} onOpenChange={setPanel}>
          <DrawerContent>
            <div className="flex items-center justify-between">
              <DrawerTitle>Summarize my week</DrawerTitle>
              <DrawerClose render={<IconButton aria-label="Close the assistant" />}>
                <XIcon />
              </DrawerClose>
            </div>
            <WeekSummary />
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}

const bookings = [
  ['Oct 12 - Oct 18', '16', '15', '0'],
  ['Oct 19 - Oct 25', '18', '16', '1'],
  ['Oct 26 - Nov 1', '21', '19', '1'],
  ['Nov 2 - Nov 8', '20', '18', '0'],
]

function AssistantPage(): ReactElement {
  return (
    <div className="mx-auto flex min-h-full max-w-2xl flex-col gap-6 px-4 pt-8">
      <Heading level={1} size="h3">
        Assistant
      </Heading>
      <Conversation question="How did my bookings go since September?" note="Answers can be wrong.">
        <Lookup title="Looked up 2 things">Your bookings since 1 September, and the nine weeks before.</Lookup>
        <Text>You had 164 bookings in the last 9 weeks, 18% more than the 9 weeks before. These are the last four.</Text>
        <Figures label="Bookings by week" columns={['Week', 'Scheduled', 'Completed', 'Cancelled']} rows={bookings} />
      </Conversation>
    </div>
  )
}

const everything = [...groups.flat(), ...footer].flatMap((entry) => [entry, ...(entry.pages ?? [])])

function Later({ href }: { href: string }): ReactElement {
  return (
    <EmptyState className="min-h-full">
      <EmptyStateHeader>
        <EmptyStateTitle render={(props) => <h1 {...props} />}>{everything.find((page) => page.href === href)?.label}</EmptyStateTitle>
        <EmptyStateDescription>This page is not part of the example.</EmptyStateDescription>
      </EmptyStateHeader>
    </EmptyState>
  )
}

function pageAt(href: string, go: (href: string) => void): ReactNode {
  if (href === '/calendar') return <CalendarPage />
  if (href === '/assistant') return <AssistantPage />
  if (href.startsWith('/insights/')) return <Insights tab={href.slice('/insights/'.length)} onTabChange={(tab) => go(`/insights/${tab}`)} />
  return <Later href={href} />
}

/** The navigation works: every page changes in place, as with a router. */
function App({ start, collapsed }: { start: string; collapsed?: boolean }): ReactElement {
  const [current, setCurrent] = useState(start)
  return (
    <AppShell groups={groups} footer={footer} current={current} onNavigate={setCurrent} {...(collapsed === undefined ? {} : { defaultCollapsed: collapsed })}>
      {pageAt(current, setCurrent)}
    </AppShell>
  )
}

const at = (value: string) => ({ ground: 'paper', viewport: { value, isRotated: false } })

export const Calendar = meta.story({
  name: 'Calendar at 1280px',
  globals: at('w1280'),
  render: () => <App start="/calendar" collapsed />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'November 2026', level: 1 })).toBeVisible()
    await expect(within(canvas.getByRole('region', { name: 'Monday, November 2' })).getAllByRole('listitem')).toHaveLength(4)
    await expect(canvas.getByRole('complementary', { name: 'Summarize my week' })).toBeVisible()
    await expectView(1280)
  },
})

export const CalendarNarrow = meta.story({
  name: 'Calendar at 320px',
  globals: at('w320'),
  render: () => <App start="/calendar" />,
  play: async ({ canvas }) => {
    // One day at a time.
    await expect(canvas.getAllByRole('region', { name: /, November \d$/ })).toHaveLength(1)
    await userEvent.click(canvas.getByRole('button', { name: 'Tue 3' }))
    await expect(canvas.getByRole('region', { name: 'Tuesday, November 3' })).toBeVisible()
    await expectView(320)
  },
})

export const Assistant = meta.story({
  name: 'Assistant',
  globals: at('w1280'),
  render: () => <App start="/assistant" collapsed />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Your question' }), 'And in October?')
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(within(canvas.getByRole('log')).getByText('And in October?')).toBeVisible()
    await expect(canvas.getByRole('textbox', { name: 'Your question' })).toHaveValue('')
    await expectView(1280)
  },
})

export const InsightsPage = meta.story({
  name: 'Insights, sidebar open',
  globals: at('w1280'),
  render: () => <App start="/insights/usage" />,
  play: async ({ canvas, canvasElement }) => {
    const nav = within(canvas.getByRole('navigation', { name: 'Main' }))
    // The second level is open, because the page is in it.
    await expect(nav.getByRole('link', { name: 'Your usage' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(nav.getByRole('button', { name: 'Insights' }))
    await waitFor(() => expect(nav.queryByRole('link', { name: 'Your usage' })).toBeNull())
    await userEvent.click(nav.getByRole('button', { name: 'Insights' }))
    // The menu and the tabs lead to the same page.
    await userEvent.click(await nav.findByRole('link', { name: 'Meetings' }))
    await expect(canvas.getByRole('tab', { name: 'Meetings' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(canvas.getByRole('tab', { name: 'Your usage' }))
    await expect(nav.getByRole('link', { name: 'Your usage' })).toHaveAttribute('aria-current', 'page')
    // 8px around the content.
    const main = canvas.getByRole('main').getBoundingClientRect()
    await expect([main.top, window.innerWidth - main.right, window.innerHeight - main.bottom]).toEqual([8, 8, 8])
    await expect(canvasElement.querySelector('[data-slot="example-sidebar"]')?.clientWidth).toBe(240)
    await expectView(1280)
  },
})

export const Rail = meta.story({
  name: 'Second level beside the rail',
  globals: at('w768'),
  render: () => <App start="/insights/usage" />,
  play: async ({ canvas, canvasElement }) => {
    // Between a phone and a desktop it starts as a rail.
    await expect(canvasElement.querySelector('[data-slot="example-sidebar"]')?.clientWidth).toBe(64)
    canvas.getByRole('button', { name: 'Insights' }).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Teams' }))
    await expect(canvas.getByRole('tab', { name: 'Teams' })).toHaveAttribute('aria-selected', 'true')
    canvas.getByRole('button', { name: 'Insights' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(await screen.findByRole('menuitem', { name: 'Teams' })).toHaveAttribute('aria-current', 'page')
  },
})

export const Phone = meta.story({
  name: 'Menu at 320px',
  globals: at('w320'),
  render: () => <App start="/insights/usage" />,
  play: async ({ canvas }) => {
    await expectView(320)
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    const menu = await screen.findByRole('dialog', { name: 'Menu' })
    await waitFor(() => expect(within(menu).getByRole('link', { name: 'Your usage' })).toBeVisible())
    await userEvent.click(within(menu).getByRole('link', { name: 'People' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(canvas.getByRole('heading', { name: 'People' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    await screen.findByRole('dialog', { name: 'Menu' })
  },
})
