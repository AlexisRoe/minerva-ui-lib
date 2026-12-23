import { InfoFlag } from 'minerva-ui-lib/minerva/info-flag'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/InfoFlag',
  component: InfoFlag,
  parameters: { layout: 'centered', grounds: ['paper'] },
})

export const OnPaper = meta.story({
  name: 'On Paper',
  render: () => <InfoFlag>New lesson</InfoFlag>,
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('New lesson'), { fill: '#EFF6FE', ink: '#006FBF', radius: '4px' })
  },
})
