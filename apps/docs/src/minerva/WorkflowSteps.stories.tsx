import { Badge } from 'minerva-ui-lib/components/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { BellIcon, ChartColumnIcon, CheckIcon, EllipsisIcon, MessageCircleIcon, ZapIcon } from 'minerva-ui-lib/icons'
import { WorkflowStep, WorkflowStepContent, WorkflowStepHeader, WorkflowSteps, WorkflowStepTitle } from 'minerva-ui-lib/minerva/workflow-steps'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/WorkflowSteps', component: WorkflowSteps, parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/** To show what Minerva does by itself: what starts it, each step after that, and how far it has come. */
export const OnPaper = meta.story({
  name: 'A workflow on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <WorkflowSteps className="w-72">
      <WorkflowStep>
        <WorkflowStepHeader icon={<ZapIcon />}>
          <WorkflowStepTitle render={(props) => <h2 {...props} />}>When a report comes in</WorkflowStepTitle>
        </WorkflowStepHeader>
        <WorkflowStepContent>Active for all teams</WorkflowStepContent>
      </WorkflowStep>
      <WorkflowStep>
        <WorkflowStepHeader icon={<MessageCircleIcon />}>
          <WorkflowStepTitle render={(props) => <h2 {...props} />}>Thank the reporter</WorkflowStepTitle>
          <Badge variant="secondary">
            <CheckIcon />
            Sent
          </Badge>
        </WorkflowStepHeader>
        <WorkflowStepContent>Thanks for reporting this. The IT team will look at it.</WorkflowStepContent>
      </WorkflowStep>
      <WorkflowStep>
        <WorkflowStepHeader icon={<CheckIcon />}>
          <WorkflowStepTitle render={(props) => <h2 {...props} />}>Close the report</WorkflowStepTitle>
        </WorkflowStepHeader>
      </WorkflowStep>
    </WorkflowSteps>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expectMeasures(slot(canvasElement, 'workflow-step-card'), { fill: '#FFFFFF', radius: '16px' })
  },
})

/** For a short overview, when the titles say it all. */
export const TitlesOnly = meta.story({
  name: 'Titles only',
  render: () => (
    <WorkflowSteps className="w-72">
      <WorkflowStep>
        <WorkflowStepHeader icon={<ZapIcon />}>
          <WorkflowStepTitle>A lesson is due</WorkflowStepTitle>
        </WorkflowStepHeader>
      </WorkflowStep>
      <WorkflowStep>
        <WorkflowStepHeader icon={<BellIcon />}>
          <WorkflowStepTitle>Remind the team</WorkflowStepTitle>
        </WorkflowStepHeader>
      </WorkflowStep>
      <WorkflowStep>
        <WorkflowStepHeader icon={<ChartColumnIcon />}>
          <WorkflowStepTitle>Update the team overview</WorkflowStepTitle>
        </WorkflowStepHeader>
      </WorkflowStep>
    </WorkflowSteps>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expect(slot(canvasElement, 'workflow-step-content')).toBeNull()
  },
})

/** Where people can change the workflow. The actions on a step stand in a menu after its title. */
export const WithMenu = meta.story({
  name: 'With actions on a step',
  render: () => (
    <WorkflowSteps className="w-72">
      <WorkflowStep>
        <WorkflowStepHeader icon={<ZapIcon />}>
          <WorkflowStepTitle>When a report comes in</WorkflowStepTitle>
        </WorkflowStepHeader>
      </WorkflowStep>
      <WorkflowStep>
        <WorkflowStepHeader icon={<MessageCircleIcon />}>
          <WorkflowStepTitle>Thank the reporter</WorkflowStepTitle>
          <DropdownMenu>
            <DropdownMenuTrigger render={<IconButton aria-label="Actions for Thank the reporter" />}>
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit message</DropdownMenuItem>
              <DropdownMenuItem>Pause step</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </WorkflowStepHeader>
        <WorkflowStepContent>Thanks for reporting this. The IT team will look at it.</WorkflowStepContent>
      </WorkflowStep>
    </WorkflowSteps>
  ),
  parameters: { a11y: { context: 'body' } },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions for Thank the reporter' }))
    const pause = await screen.findByRole('menuitem', { name: 'Pause step' })
    // After the opening fade.
    await waitFor(() => expect(pause).toBeVisible())
  },
})

/** The same workflow on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'A workflow on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'workflow-step-card'), { fill: '#15142E' })
  },
})
