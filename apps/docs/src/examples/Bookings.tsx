import { Badge } from 'minerva-ui-lib/components/badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from 'minerva-ui-lib/components/breadcrumb'
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Link } from 'minerva-ui-lib/components/link'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { Text } from 'minerva-ui-lib/components/text'
import { CalendarIcon, CheckIcon, SearchIcon, UserIcon, VideoIcon, XIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, useState } from 'react'
import { useToastManager } from './parts.tsx'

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

export function BookingsPage({ onOpen }: { onOpen: (href: string) => void }): ReactElement {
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
    <div className="mx-auto flex max-w-2xl flex-col px-4 pt-4 md:pt-8">
      <div className="flex flex-wrap items-center gap-1.5 pb-4">
        <Heading level={1} size="title" className="mr-auto">
          Bookings
        </Heading>
        <Select items={filters} value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Show" className="w-32 rounded-full">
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
              <Link
                href={`/bookings/${booking.id}`}
                className="no-underline"
                onClick={(event) => {
                  event.preventDefault()
                  onOpen(`/bookings/${booking.id}`)
                }}
              >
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
                <VideoIcon />
                {booking.place ?? 'Video call'}
              </Text>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function BookingPage({ id, onBack }: { id: string; onBack: () => void }): ReactElement {
  const booking = bookings.find((entry) => entry.id === id) ?? bookings[0]
  const [cancelled, setCancelled] = useState(false)
  const facts = [
    { icon: <CalendarIcon />, name: 'When', text: `${booking?.day}, ${booking?.time}` },
    { icon: <UserIcon />, name: 'Who', text: booking?.who },
    { icon: <VideoIcon />, name: 'Where', text: booking?.place ?? 'Not decided yet' },
  ]
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-4 p-4 md:pt-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/bookings"
              onClick={(event) => {
                event.preventDefault()
                onBack()
              }}
            >
              Bookings
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{booking?.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col items-start gap-1.5">
        <Badge variant="secondary">{cancelled ? 'Cancelled' : 'Upcoming'}</Badge>
        <Heading level={1} size="h3">
          {booking?.title}
        </Heading>
        <Text>{booking?.who}</Text>
      </div>
      <Button className="min-h-11 w-full sm:w-auto" disabled={cancelled}>
        <VideoIcon />
        Join video call
      </Button>
      <div className="grid w-full grid-cols-2 gap-2 sm:flex">
        <Button variant="secondary" className="min-h-11">
          Reschedule
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={() => setCancelled(!cancelled)}>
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
    </div>
  )
}
