import { Separator } from 'minerva-ui-lib/components/separator'
import { Stack } from 'minerva-ui-lib/components/stack'
import { Text } from 'minerva-ui-lib/components/text'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Separator',
  component: Separator,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** One lies, one stands, and both are one pixel thick. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const [lying, standing] = within(canvasElement).getAllByRole('separator')
  await expect(lying?.getBoundingClientRect().height).toBe(1)
  await expect(standing).toHaveAttribute('aria-orientation', 'vertical')
  await expect(standing?.getBoundingClientRect().width).toBe(1)
  await expect(standing?.getBoundingClientRect().height).toBeGreaterThan(10)
}

/** Between two groups under each other, when space alone does not separate them. */
export const Horizontal = meta.story({
  name: 'Under each other',
  render: () => (
    <Stack gap="lg" className="w-72">
      <Text>Reported by Finance on Monday.</Text>
      <Separator />
      <Text>Examined on Tuesday. It was suspicious.</Text>
    </Stack>
  ),
})

/** Between things in one row, such as short facts about an email. It is as high as the row. */
export const Vertical = meta.story({
  name: 'Side by side',
  render: () => (
    <div className="flex gap-4 font-body text-label font-normal">
      <span>In quarantine</span>
      <Separator orientation="vertical" />
      <span>4 reports</span>
    </div>
  ),
})

/** Both on Midnight. The line follows the ground. */
export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="flex w-72 flex-col gap-4 font-body text-label font-normal">
      <p>Reported by Finance</p>
      <Separator />
      <div className="flex gap-4">
        <span>Quarantine</span>
        <Separator orientation="vertical" />
        <span>Reports</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnPaper = OnMidnight.extend({
  name: 'On Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  play: async ({ canvasElement }) => check(canvasElement),
})
