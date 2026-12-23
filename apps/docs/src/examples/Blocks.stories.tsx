import type { LucideIcon } from 'lucide-react'
import { MessageCircle, Zap } from 'lucide-react'
import { Avatar, AvatarFallback } from 'minerva-ui-lib/components/avatar'
import { Badge } from 'minerva-ui-lib/components/badge'
import { ButtonGroup, ButtonGroupSeparator } from 'minerva-ui-lib/components/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Switch } from 'minerva-ui-lib/components/switch'
import { Text } from 'minerva-ui-lib/components/text'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { CheckIcon, ClockIcon, CopyIcon, EllipsisIcon, ExternalLinkIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Line } from './parts.tsx'

const meta = preview.meta({ title: 'Examples/Blocks', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

interface Step {
  icon: LucideIcon
  title: string
  text: string
  sent?: boolean
}

const steps: readonly Step[] = [
  { icon: Zap, title: '24 hours before event', text: 'Active on Intro call' },
  { icon: MessageCircle, title: 'Send SMS to attendee', text: 'Reminder: Intro call with Lena Brandt is tomorrow at 10:00am.', sent: true },
]

/** What happens, in order. The line between two steps is decoration: the list says the order. */
function Steps(): ReactElement {
  return (
    <ol className="flex w-72 list-none flex-col sm:w-80">
      {steps.map(({ icon, title, text, sent }) => (
        <li key={title} className="group/step flex flex-col items-center">
          <span aria-hidden="true" className="h-5 w-px bg-foreground group-first/step:hidden" />
          <div className="w-full rounded-xl bg-card text-card-foreground shadow-card ring-1 ring-border">
            <div className="flex items-center gap-3 border-b border-border p-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
                <Line icon={icon} />
              </span>
              <Heading level={2} size="lead" className="min-w-0 flex-1 text-label">
                {title}
              </Heading>
              {sent && (
                <Badge variant="secondary">
                  <CheckIcon />
                  Sent
                </Badge>
              )}
            </div>
            <Text size="label" className="p-3">
              {text}
            </Text>
          </div>
        </li>
      ))}
    </ol>
  )
}

const times = ['9:00am', '9:30am', '10:00am']

function EventType(): ReactElement {
  const [on, setOn] = useState(true)
  const [copied, setCopied] = useState(false)
  const [time, setTime] = useState('10:00am')
  return (
    <div className="flex w-72 flex-col gap-4 sm:w-md">
      <section aria-labelledby="event" className="flex flex-wrap items-center gap-4 rounded-xl bg-card p-4 text-card-foreground shadow-card ring-1 ring-border">
        <div className="mr-auto flex flex-col items-start gap-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Heading level={2} size="lead" id="event" className="text-label font-semibold">
              Intro call
            </Heading>
            <Text size="label">/acme/intro</Text>
          </div>
          <Badge variant="secondary">
            <ClockIcon />
            30m
          </Badge>
        </div>
        <span className="flex items-center gap-2 font-body text-label font-light">
          <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
          <Switch aria-label="Take bookings for Intro call" checked={on} onCheckedChange={setOn} />
        </span>
        <ButtonGroup aria-label="Intro call" className="rounded-lg ring-1 ring-border">
          <IconButton aria-label="Open the booking page">
            <ExternalLinkIcon />
          </IconButton>
          <ButtonGroupSeparator />
          <IconButton aria-label={copied ? 'Link copied' : 'Copy the link'} onClick={() => setCopied(true)}>
            {copied ? <CheckIcon /> : <CopyIcon />}
          </IconButton>
          <ButtonGroupSeparator />
          <DropdownMenu>
            <DropdownMenuTrigger render={<IconButton aria-label="More actions" />}>
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </section>
      <div className="flex flex-wrap items-center gap-2">
        <Avatar size="sm" aria-hidden="true">
          <AvatarFallback>LB</AvatarFallback>
        </Avatar>
        <Text size="label" id="day" className="mr-2">
          <span className="font-semibold">Thu</span> 22
        </Text>
        <ToggleGroup
          aria-labelledby="day"
          value={[time]}
          onValueChange={([next]) => next !== undefined && setTime(String(next))}
          variant="outline"
          className="flex-wrap"
        >
          {times.map((value) => (
            <ToggleGroupItem key={value} value={value} className="not-data-pressed:bg-card">
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  )
}

export const WorkflowOnPaper = meta.story({ name: 'Workflow on Paper', globals: { ground: 'paper' }, render: () => <Steps /> })
export const WorkflowOnMidnight = meta.story({ name: 'Workflow on Midnight', globals: { ground: 'night' }, render: () => <Steps /> })

export const EventOnPaper = meta.story({
  name: 'Event type and times on Paper',
  globals: { ground: 'paper' },
  render: () => <EventType />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '9:30am' }))
    await expect(canvas.getByRole('button', { name: '10:00am' })).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(canvas.getByRole('button', { name: 'Copy the link' }))
    await expect(canvas.getByRole('button', { name: 'Link copied' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: '10:00am' }))
  },
})
export const EventOnMidnight = meta.story({ name: 'Event type and times on Midnight', globals: { ground: 'night' }, render: () => <EventType /> })
