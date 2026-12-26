import { Avatar, AvatarFallback } from 'minerva-ui-lib/components/avatar'
import { Badge } from 'minerva-ui-lib/components/badge'
import { ButtonGroup, ButtonGroupSeparator } from 'minerva-ui-lib/components/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Switch } from 'minerva-ui-lib/components/switch'
import { Text } from 'minerva-ui-lib/components/text'
import { useCopyToClipboard } from 'minerva-ui-lib/hooks/use-copy-to-clipboard'
import { CheckIcon, ClockIcon, CopyIcon, EllipsisIcon, ExternalLinkIcon, MessageCircleIcon, ZapIcon } from 'minerva-ui-lib/icons'
import { TimeSlots } from 'minerva-ui-lib/minerva/time-slots'
import { WorkflowStep, WorkflowStepContent, WorkflowStepHeader, WorkflowSteps, WorkflowStepTitle } from 'minerva-ui-lib/minerva/workflow-steps'
import { type ReactElement, useState } from 'react'
import { expect, spyOn, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Patterns/Blocks', parameters: { layout: 'centered', grounds: ['light', 'dark'] } })

/** What happens, in order. */
function Steps(): ReactElement {
  return (
    <WorkflowSteps className="w-72 sm:w-80">
      <WorkflowStep>
        <WorkflowStepHeader icon={<ZapIcon />}>
          <WorkflowStepTitle render={(props) => <h2 {...props} />}>24 hours before event</WorkflowStepTitle>
        </WorkflowStepHeader>
        <WorkflowStepContent>Active on Intro call</WorkflowStepContent>
      </WorkflowStep>
      <WorkflowStep>
        <WorkflowStepHeader icon={<MessageCircleIcon />}>
          <WorkflowStepTitle render={(props) => <h2 {...props} />}>Send SMS to attendee</WorkflowStepTitle>
          <Badge variant="secondary">
            <CheckIcon />
            Sent
          </Badge>
        </WorkflowStepHeader>
        <WorkflowStepContent>Reminder: Intro call with Lena Brandt is tomorrow at 10:00am.</WorkflowStepContent>
      </WorkflowStep>
    </WorkflowSteps>
  )
}

const times = ['9:00am', '9:30am', '10:00am'].map((time) => ({ value: time, label: time }))

function EventType(): ReactElement {
  const [on, setOn] = useState(true)
  const [copying, copy] = useCopyToClipboard()
  const copied = copying === 'copied'
  const [time, setTime] = useState('10:00am')
  return (
    <div className="flex w-72 flex-col gap-4 sm:w-md">
      <section aria-labelledby="event" className="flex flex-wrap items-center gap-4 rounded-xl bg-card p-4 text-card-foreground shadow-card ring-1 ring-border">
        <div className="mr-auto flex flex-col items-start gap-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Heading level={2} size="lead" id="event" className="text-label font-bold">
              Intro call
            </Heading>
            <Text size="label">/acme/intro</Text>
          </div>
          <Badge variant="secondary">
            <ClockIcon />
            30m
          </Badge>
        </div>
        <span className="flex items-center gap-2 font-body text-label font-normal">
          <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
          <Switch aria-label="Take bookings for Intro call" checked={on} onCheckedChange={setOn} />
        </span>
        <ButtonGroup aria-label="Intro call" className="rounded-lg ring-1 ring-border">
          <IconButton aria-label="Open the booking page">
            <ExternalLinkIcon />
          </IconButton>
          <ButtonGroupSeparator />
          <IconButton aria-label={copied ? 'Link copied' : 'Copy the link'} onClick={() => copy('https://example.com/acme/intro')}>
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
          <span className="font-bold">Thu</span> 22
        </Text>
        <TimeSlots aria-labelledby="day" value={time} onValueChange={setTime} slots={times} />
      </div>
    </div>
  )
}

export const WorkflowOnPaper = meta.story({ name: 'Workflow, light', globals: { ground: 'light' }, render: () => <Steps /> })
export const WorkflowOnMidnight = meta.story({ name: 'Workflow, dark', globals: { ground: 'dark' }, render: () => <Steps /> })

export const EventOnPaper = meta.story({
  name: 'Event type and times, light',
  globals: { ground: 'light' },
  render: () => <EventType />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '9:30am' }))
    await expect(canvas.getByRole('radio', { name: '10:00am' })).not.toBeChecked()
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy the link' }))
      await expect(await canvas.findByRole('button', { name: 'Link copied' })).toBeVisible()
      await expect(writeText).toHaveBeenCalledExactlyOnceWith('https://example.com/acme/intro')
    } finally {
      writeText.mockRestore()
    }
    await userEvent.click(canvas.getByRole('radio', { name: '10:00am' }))
  },
})
export const EventOnMidnight = meta.story({ name: 'Event type and times, dark', globals: { ground: 'dark' }, render: () => <EventType /> })
