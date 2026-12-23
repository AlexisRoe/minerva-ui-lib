import { Ticket, Video } from 'lucide-react'
import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Link } from 'minerva-ui-lib/components/link'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { Text } from 'minerva-ui-lib/components/text'
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ClockIcon, EllipsisIcon, LinkIcon, MailIcon, SearchIcon, UserIcon, XIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, type ReactNode, useState } from 'react'
import { expect, screen, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView } from '../views/frame.tsx'
import { Line, Toasts, useToastManager } from './parts.tsx'

const meta = preview.meta({ title: 'Examples/Phone app', parameters: { grounds: ['paper'], a11y: { context: 'body' } } })

interface Booking {
  id: string
  day: string
  time: string
  title: string
  who: string
  /** Where it takes place. Without it the booking waits for an answer. */
  place?: string
}

const bookings: readonly Booking[] = [
  { id: 'demo', day: 'Today', time: '10:00am – 10:45am', title: 'Product demo', who: 'You and Maya Patel', place: 'Video call' },
  { id: 'meeting', day: 'Today', time: '1:30pm – 2:00pm', title: '30 min meeting', who: 'You and Jonas Weber', place: 'Video call' },
  { id: 'intro', day: 'Thu, Nov 12', time: '4:00pm – 4:15pm', title: '15 min intro', who: 'You and Sofia Alvarez' },
  { id: 'call', day: 'Fri, Nov 13', time: '9:00am – 10:00am', title: 'Customer onboarding', who: 'You and Lena Brandt', place: 'Video call' },
]

const filters = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'open', label: 'Unconfirmed' },
]

const places = [
  { label: 'Bookings', href: '/bookings', icon: <CalendarIcon size={20} /> },
  { label: 'Links', href: '/links', icon: <LinkIcon size={20} /> },
  { label: 'Events', href: '/events', icon: <Line icon={Ticket} size={20} /> },
  { label: 'Times', href: '/times', icon: <ClockIcon size={20} /> },
  { label: 'More', href: '/more', icon: <EllipsisIcon size={20} /> },
]

/** The main places at the bottom, in reach of a thumb. */
function BottomNavigation({ current }: { current: string }): ReactElement {
  return (
    <nav aria-label="Main" className="sticky bottom-2 -mx-2 mt-auto rounded-xl bg-card p-2 shadow-card ring-1 ring-border">
      <ul className="flex list-none">
        {places.map(({ label, href, icon }) => (
          <li key={href} className="min-w-0 flex-1">
            <Link
              href={href}
              aria-current={href === current ? 'page' : undefined}
              className="group/place flex min-h-11 flex-col items-center gap-1 rounded-lg py-1 font-interface text-caption no-underline aria-[current]:font-medium"
            >
              {/* The fill is behind the icon only, so a long label never touches its edge. */}
              <span className="flex h-7 w-12 items-center justify-center rounded-full group-aria-[current]/place:bg-(--secondary-on-card)">{icon}</span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Bookings(): ReactElement {
  const [filter, setFilter] = useState<string | null>('upcoming')
  const [answers, setAnswers] = useState<Readonly<Record<string, 'confirmed' | 'rejected'>>>({})
  const { add, close } = useToastManager()

  function answer(id: string, next: 'confirmed' | 'rejected'): void {
    const before = answers
    setAnswers({ ...answers, [id]: next })
    const toast = add({
      title: next === 'confirmed' ? 'Booking confirmed' : 'Booking rejected',
      actionProps: {
        children: 'Undo',
        onClick: () => {
          setAnswers(before)
          close(toast)
        },
      },
    })
  }

  const waiting = ({ id, place }: Booking): boolean => place === undefined && answers[id] === undefined
  const shown = bookings.filter((booking) => answers[booking.id] !== 'rejected' && (filter === 'upcoming' || waiting(booking)))

  return (
    <div className="flex min-h-svh flex-col bg-card text-card-foreground [--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]">
      <main className="flex flex-1 flex-col px-4 pt-6 pb-4">
        <div className="flex flex-wrap items-center gap-2 pb-4">
          <Heading level={1} size="title" className="mr-auto">
            Bookings
          </Heading>
          <Select items={filters} value={filter} onValueChange={setFilter}>
            <SelectTrigger aria-label="Show" className="w-34 rounded-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {filters.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <IconButton aria-label="Search bookings" variant="secondary" className="rounded-full">
            <SearchIcon />
          </IconButton>
        </div>
        {shown.length === 0 && <Text>No booking waits for an answer.</Text>}
        <ul className="-mx-4 list-none pb-8">
          {shown.map((booking) => (
            <li key={booking.id} className="flex flex-col items-start gap-1.5 border-b border-border px-4 py-4">
              <Text size="label">
                <span className="font-medium">{booking.day}</span> {booking.time}
              </Text>
              {waiting(booking) && <Badge>Unconfirmed</Badge>}
              <Heading level={2} size="lead">
                <Link href={`/bookings/${booking.id}`} className="no-underline">
                  {booking.title}
                </Link>
              </Heading>
              <Text size="label">{booking.who}</Text>
              {waiting(booking) ? (
                <div className="flex gap-2 self-end pt-1">
                  <Button variant="secondary" onClick={() => answer(booking.id, 'rejected')}>
                    <XIcon />
                    Reject
                  </Button>
                  <Button onClick={() => answer(booking.id, 'confirmed')}>
                    <CheckIcon />
                    Confirm
                  </Button>
                </div>
              ) : (
                <Text size="label" className="flex items-center gap-2">
                  <Line icon={Video} />
                  {booking.place ?? 'Video call'}
                </Text>
              )}
            </li>
          ))}
        </ul>
        <BottomNavigation current="/bookings" />
      </main>
    </div>
  )
}

const facts: readonly { icon: ReactNode; name: string; text: string }[] = [
  { icon: <CalendarIcon />, name: 'When', text: 'Today, 10:00 – 10:45' },
  { icon: <UserIcon />, name: 'Who', text: 'Maya Patel, Northwind' },
  { icon: <MailIcon />, name: 'Email', text: 'maya@example.com' },
  { icon: <Line icon={Video} />, name: 'Where', text: 'Video call' },
]

function BookingDetails(): ReactElement {
  const [cancelled, setCancelled] = useState(false)
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col items-start gap-4 bg-card p-4 text-card-foreground [--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]">
      <Link href="/bookings" className="flex min-h-11 items-center gap-1 font-body text-body font-light no-underline">
        <ChevronLeftIcon size={20} />
        Bookings
      </Link>
      <div className="flex flex-col items-start gap-1.5">
        <Badge variant="secondary">{cancelled ? 'Cancelled' : 'Upcoming'}</Badge>
        <Heading level={1} size="h3">
          Product demo
        </Heading>
        <Text>45 minutes with Maya Patel</Text>
      </div>
      <Button className="min-h-11 w-full rounded-full" disabled={cancelled}>
        <Line icon={Video} />
        Join video call
      </Button>
      <div className="grid w-full grid-cols-2 gap-2">
        <Button variant="secondary" className="min-h-11 rounded-full">
          Reschedule
        </Button>
        <Button variant="secondary" className="min-h-11 rounded-full" onClick={() => setCancelled(!cancelled)}>
          {cancelled ? 'Restore' : 'Cancel'}
        </Button>
      </div>
      <dl className="w-full rounded-xl bg-muted font-body text-body font-light">
        {facts.map(({ icon, name, text }) => (
          <div key={name} className="flex items-center gap-3 border-border px-4 py-3 not-last:border-b">
            {icon}
            <dt className="sr-only">{name}</dt>
            <dd className="min-w-0 wrap-anywhere">{text}</dd>
          </div>
        ))}
      </dl>
    </main>
  )
}

const phone = { ground: 'paper', viewport: { value: 'w320', isRotated: false } }

export const List = meta.story({
  name: 'Bookings',
  globals: phone,
  render: () => (
    <Toasts>
      <Bookings />
    </Toasts>
  ),
  play: async ({ canvas }) => {
    await expectView(320)
    await expect(canvas.getByRole('link', { name: 'Bookings' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }))
    await expect(canvas.queryByText('Unconfirmed')).toBeNull()
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await expect(canvas.getByText('Unconfirmed')).toBeVisible()
  },
})

export const Details = meta.story({
  name: 'One booking',
  globals: phone,
  render: () => <BookingDetails />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }))
    await expect(canvas.getByText('Cancelled')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Restore' }))
    await expect(canvas.getByRole('button', { name: 'Join video call' })).toBeEnabled()
    await expectView(320)
  },
})
