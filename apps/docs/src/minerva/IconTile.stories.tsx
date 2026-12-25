import { LinkIcon, RefreshCwIcon } from 'minerva-ui-lib/icons'
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle } from 'minerva-ui-lib/minerva/feature-card'
import { IconTile } from 'minerva-ui-lib/minerva/icon-tile'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/IconTile', component: IconTile, parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/** To help people find a card again. The title says the same in words. */
export const OnPaper = meta.story({
  name: 'Above the title of a card',
  globals: { ground: 'paper' },
  render: () => (
    <FeatureCard className="w-72">
      <FeatureCardHeader>
        <IconTile className="mb-2">
          <LinkIcon />
        </IconTile>
        <FeatureCardTitle render={(props) => <h2 {...props} />}>Check every link</FeatureCardTitle>
        <FeatureCardDescription>See where a link leads before you open it.</FeatureCardDescription>
      </FeatureCardHeader>
    </FeatureCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const tile = slot(canvasElement, 'icon-tile')
    await expect(tile?.getBoundingClientRect().width).toBe(32)
    await expect(tile?.getBoundingClientRect().height).toBe(32)
    await expect(canvas.getByRole('heading', { name: 'Check every link' })).toBeVisible()
  },
})

/** In a row with a title. A long title wraps, and the tile keeps its size. */
export const Beside = meta.story({
  name: 'Beside a title',
  render: () => (
    <div className="flex w-56 items-center gap-3 font-body text-label">
      <IconTile>
        <RefreshCwIcon />
      </IconTile>
      <span>Reports from all teams are loaded again every five minutes</span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(slot(canvasElement, 'icon-tile')?.getBoundingClientRect().width).toBe(32)
  },
})

/** The same tile in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'Above the title on Midnight', globals: { ground: 'night' } })

/** Even an icon with a name stays silent, because the title beside it says the same. */
export const Silent = meta.story({
  name: 'Not announced',
  tags: ['test-only'],
  render: () => (
    <IconTile>
      <LinkIcon label="An address" />
    </IconTile>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull()
  },
})
