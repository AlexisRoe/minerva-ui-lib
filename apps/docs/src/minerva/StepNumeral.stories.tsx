import { Text } from 'minerva-ui-lib/components/text'
import { StepNumeral } from 'minerva-ui-lib/minerva/step-numeral'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/StepNumeral',
  component: StepNumeral,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Steps() {
  return (
    <ol className="flex list-none flex-col gap-4">
      {['Read the sender address.', 'Look at the links without opening them.', 'Report the email.'].map((step, index) => (
        <li key={step} className="flex items-baseline gap-4">
          <StepNumeral aria-hidden="true">{index + 1}</StepNumeral>
          <Text>{step}</Text>
        </li>
      ))}
    </ol>
  )
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Steps />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expectMeasures(slot(canvasElement, 'step-numeral'), { type: '14px / 600 / 14px / normal', ink: 'rgba(20, 20, 20, 0.6)', family: 'Roboto Mono' })
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Steps /> })
