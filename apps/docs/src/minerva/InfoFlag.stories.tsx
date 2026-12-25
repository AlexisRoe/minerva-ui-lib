import { Link } from 'minerva-ui-lib/components/link'
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle } from 'minerva-ui-lib/minerva/feature-card'
import { InfoFlag } from 'minerva-ui-lib/minerva/info-flag'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/InfoFlag',
  component: InfoFlag,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** To tell people that something is new to them. Two or three words are enough. */
export const OnPaper = meta.story({
  name: 'A note',
  render: () => <InfoFlag>New lesson</InfoFlag>,
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('New lesson'), { fill: '#EFF6FE', ink: '#006FBF', radius: '4px' })
  },
})

/** Above the title of a card, when the whole card is about something new. */
export const AboveTitle = meta.story({
  name: 'Above a title',
  render: () => (
    <FeatureCard className="w-72 sm:w-96">
      <FeatureCardHeader>
        <InfoFlag>New lesson</InfoFlag>
        <FeatureCardTitle render={(props) => <h2 {...props} />}>Reading a sender address</FeatureCardTitle>
        <FeatureCardDescription>The name can say anything. The address behind it says more.</FeatureCardDescription>
      </FeatureCardHeader>
    </FeatureCard>
  ),
  play: async ({ canvas }) => {
    // The flag is not part of the heading.
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveAccessibleName('Reading a sender address')
    await expect(canvas.getByText('New lesson')).toBeVisible()
  },
})

/** Beside one entry of a list, when only that one has changed. */
export const InList = meta.story({
  name: 'In a list',
  render: () => (
    <ul className="flex w-72 list-none flex-col gap-3 rounded-xl bg-card p-6 text-body text-card-foreground shadow-card sm:w-96">
      <li>
        <Link href="/lessons/phishing">Phishing</Link>
      </li>
      <li className="flex flex-wrap items-center gap-2">
        <Link href="/lessons/passwords">Passwords</Link>
        <InfoFlag>Updated</InfoFlag>
      </li>
      <li>
        <Link href="/lessons/usb-sticks">USB sticks</Link>
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    // The flag stays outside the link, so it is no part of its name.
    await expect(canvas.getByRole('link', { name: 'Passwords' })).toBeVisible()
    await expect(canvas.getByText('Updated').closest('a')).toBeNull()
  },
})
