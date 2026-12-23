import { Separator } from 'minerva-ui-lib/components/separator'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Separator',
  component: Separator,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex w-72 flex-col gap-4 font-body text-label font-light">
      <p>Reported by Finance</p>
      <Separator />
      <div className="flex gap-4">
        <span>Quarantine</span>
        <Separator orientation="vertical" />
        <span>Reports</span>
      </div>
    </div>
  )
}

/** One lies, one stands, and both are one pixel thick. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const [lying, standing] = within(canvasElement).getAllByRole('separator')
  await expect(lying?.getBoundingClientRect().height).toBe(1)
  await expect(standing).toHaveAttribute('aria-orientation', 'vertical')
  await expect(standing?.getBoundingClientRect().width).toBe(1)
  await expect(standing?.getBoundingClientRect().height).toBeGreaterThan(10)
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})
