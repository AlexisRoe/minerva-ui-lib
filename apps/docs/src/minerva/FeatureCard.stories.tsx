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

/** To present something Minerva can do, with a piece of the real interface below the words. */
export const OnPaper = meta.story({
  name: 'With a product view on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <FeatureCard className="w-72 sm:w-96">
      <FeatureCardHeader>
        <FeatureCardTitle render={(props) => <h2 {...props} />}>Report in seconds</FeatureCardTitle>
        <FeatureCardDescription>One button in Outlook, and one short confirmation.</FeatureCardDescription>
      </FeatureCardHeader>
      <FeatureCardView>
        <div className="rounded-lg bg-muted p-4 text-label">Thanks. The IT team will look at it.</div>
      </FeatureCardView>
    </FeatureCard>
  ),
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

/** For a card with words only, when there is nothing to show yet. */
export const WordsOnly = meta.story({
  name: 'Words only',
  render: () => (
    <FeatureCard className="w-72 sm:w-96">
      <FeatureCardHeader>
        <FeatureCardTitle render={(props) => <h2 {...props} />}>Thanks for every report</FeatureCardTitle>
        <FeatureCardDescription>People get an answer each time, also when the email was harmless.</FeatureCardDescription>
      </FeatureCardHeader>
    </FeatureCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Thanks for every report' })).toBeVisible()
    await expect(slot(canvasElement, 'feature-card-view')).toBeNull()
  },
})

/** To point out something new, such as a lesson that was added this week. */
export const WithFlag = meta.story({
  name: 'With an info flag',
  globals: { ground: 'paper' },
  render: () => (
    <FeatureCard className="w-72 sm:w-96">
      <FeatureCardHeader>
        <InfoFlag>New lesson</InfoFlag>
        <FeatureCardTitle render={(props) => <h2 {...props} />}>Reading a sender address</FeatureCardTitle>
        <FeatureCardDescription>The name can say anything. The address behind it says more.</FeatureCardDescription>
      </FeatureCardHeader>
      <FeatureCardView>
        <div className="rounded-lg bg-muted p-4 text-label">Which of these two addresses is real?</div>
      </FeatureCardView>
    </FeatureCard>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('New lesson')).toBeVisible()
  },
})

/** The same card in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'With a product view on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'feature-card'), { fill: '#15142E', padding: '24px', radius: '16px' })
  },
})
