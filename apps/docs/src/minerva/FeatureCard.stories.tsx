import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle, FeatureCardView } from 'minerva-ui-lib/minerva/feature-card'
import { InfoFlag } from 'minerva-ui-lib/minerva/info-flag'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/FeatureCard',
  component: FeatureCard,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Feature({ flag }: { flag?: boolean }) {
  return (
    <FeatureCard className="w-72 sm:w-96">
      <FeatureCardHeader>
        {flag && <InfoFlag>New lesson</InfoFlag>}
        <FeatureCardTitle render={(props) => <h2 {...props} />}>Report in seconds</FeatureCardTitle>
        <FeatureCardDescription>One button in Outlook, and one short confirmation.</FeatureCardDescription>
      </FeatureCardHeader>
      <FeatureCardView>
        <div className="rounded-lg bg-muted p-4 text-label">Thanks. The IT team will look at it.</div>
      </FeatureCardView>
    </FeatureCard>
  )
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Feature />,
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'feature-card'), {
      fill: '#FFFFFF',
      padding: '24px',
      radius: '16px',
      gap: '32px',
      shadow: 'rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px',
    })
    const title = canvas.getByRole('heading', { level: 2, name: 'Report in seconds' })
    await expect(title).toBeVisible()
    await expectMeasures(title, { type: '18px / 300 / 23.4px / -0.2px', ink: '#242424' })
    await expectMeasures(slot(canvasElement, 'feature-card-description'), { type: '16px / 300 / 24px / normal', ink: '#6E6E6E' })
  },
})

export const WithFlag = meta.story({ name: 'With an info flag', globals: { ground: 'paper' }, render: () => <Feature flag /> })

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Feature />,
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'feature-card'), { fill: '#15142E', padding: '24px', radius: '16px' })
  },
})
