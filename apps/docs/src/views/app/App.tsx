import { Button } from 'minerva-ui-lib/components/button'
import { Drawer, DrawerContent, DrawerTitle } from 'minerva-ui-lib/components/drawer'
import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Text } from 'minerva-ui-lib/components/text'
import { useMediaQuery } from 'minerva-ui-lib/hooks/use-media-query'
import { CalendarIcon, MinusIcon, XIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, type ReactNode, useState } from 'react'
import { AppShell } from './AppShell.tsx'
import { BookingPage, BookingsPage } from './Bookings.tsx'
import { Conversation, Figures, Lookup } from './chat.tsx'
import { Insights } from './Insights.tsx'
import { footer, groups } from './navigation.tsx'
import { Toasts } from './parts.tsx'
import { WeekCalendar } from './WeekCalendar.tsx'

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
          <div className="flex items-center gap-2 py-1 pr-1 pl-3 font-body text-label font-normal">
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
      <Figures label="Meetings by day" columns={[{ label: 'Day' }, { label: 'Meetings' }, { label: 'Hours' }]} rows={weekDays} />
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
              <MinusIcon />
            </IconButton>
          </div>
          <WeekSummary />
        </aside>
      )}
      {!roomy && (
        <Drawer swipeDirection="right" open={open} onOpenChange={setPanel}>
          <DrawerContent>
            <DrawerTitle>Summarize my week</DrawerTitle>
            <WeekSummary />
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}

const bookingColumns = [
  { label: 'Week of' },
  { label: 'Scheduled', short: 'Sched.' },
  { label: 'Completed', short: 'Done' },
  { label: 'Cancelled', short: 'Canc.' },
]

const bookings = [
  ['Oct 12', '16', '15', '0'],
  ['Oct 19', '18', '16', '1'],
  ['Oct 26', '21', '19', '1'],
  ['Nov 2', '20', '18', '0'],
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
        <Figures label="Bookings by week" columns={bookingColumns} rows={bookings} />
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
  if (href === '/bookings') return <BookingsPage onOpen={go} />
  if (href.startsWith('/bookings/')) return <BookingPage id={href.slice('/bookings/'.length)} onBack={() => go('/bookings')} />
  if (href.startsWith('/insights/')) return <Insights tab={href.slice('/insights/'.length)} onTabChange={(tab) => go(`/insights/${tab}`)} />
  return <Later href={href} />
}

/** The navigation works: every page changes in place, as with a router. */
export function App({ start, open }: { start: string; open?: boolean }): ReactElement {
  const [current, setCurrent] = useState(start)
  return (
    <Toasts>
      <AppShell current={current} onNavigate={setCurrent} {...(open === undefined ? {} : { defaultOpen: open })}>
        {pageAt(current, setCurrent)}
      </AppShell>
    </Toasts>
  )
}
