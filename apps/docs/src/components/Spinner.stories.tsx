import { Button } from 'minerva-ui-lib/components/button'
import { Spinner } from 'minerva-ui-lib/components/spinner'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Spinner',
  component: Spinner,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Spinners() {
  return (
    <div className="flex items-center gap-6 text-foreground">
      <Spinner />
      <Spinner className="size-6">Loading reports</Spinner>
      <Button disabled focusableWhenDisabled>
        <Spinner aria-hidden="true" />
        Releasing email
      </Button>
    </div>
  )
}

/** Each says what is going on, once: the one in the button leaves it to the button's words. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getAllByRole('status').map((s) => s.textContent)).toEqual(['Loading', 'Loading reports'])
  await expect(canvas.getByRole('button')).toHaveAccessibleName('Releasing email')
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Spinners />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Spinners />,
  play: async ({ canvasElement }) => check(canvasElement),
})
