import { Badge } from 'minerva-ui-lib/components/badge'
import { CheckIcon, MessageCircleIcon, ZapIcon } from 'minerva-ui-lib/icons'
import { WorkflowStep, WorkflowStepContent, WorkflowStepHeader, WorkflowSteps, WorkflowStepTitle } from 'minerva-ui-lib/minerva/workflow-steps'
import type { ReactElement } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/WorkflowSteps', component: WorkflowSteps, parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

const Workflow = (): ReactElement => (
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
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Workflow />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expectMeasures(slot(canvasElement, 'workflow-step-card'), { fill: '#FFFFFF', radius: '16px' })
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Workflow /> })
