import { Button } from 'minerva-ui-lib/components/button'
import { Spinner } from 'minerva-ui-lib/components/spinner'
import { expect, userEvent, within } from 'storybook/test'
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

/** A short wait where it is clear what is loading. Screen readers hear "Loading". */
export const OnPaper = meta.story({
  name: 'Alone',
  globals: { ground: 'paper' },
  render: () => <Spinner />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Loading')
  },
})

/** After a click, until the action is done. The label says what is going on, and the button keeps the focus. */
export const InButton = meta.story({
  name: 'In a button',
  render: () => (
    <Button disabled focusableWhenDisabled>
      <Spinner aria-hidden="true" />
      Releasing email
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Releasing email' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(within(canvasElement).queryByRole('status')).toBeNull()
  },
})

/** When it may take longer: words that everyone can see. The spinner is hidden from screen readers, so nobody hears it twice. */
export const WithWords = meta.story({
  name: 'With words',
  render: () => (
    <p role="status" className="flex items-center gap-2 font-body text-label font-normal">
      <Spinner aria-hidden="true" />
      Checking the attachment. This can take a minute.
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('status')).toHaveLength(1)
  },
})

/** For an empty area that waits for its content. The size comes from `className`, and the children tell screen readers what is loading. */
export const Larger = meta.story({
  name: 'Larger, for an area',
  render: () => (
    <div className="flex h-32 w-72 items-center justify-center rounded-xl bg-card shadow-card">
      <Spinner className="size-6">Loading reports</Spinner>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const spinner = within(canvasElement).getByRole('status')
    await expect(spinner).toHaveTextContent('Loading reports')
    await expect(spinner.getBoundingClientRect().width).toBe(24)
    await expect(getComputedStyle(spinner.querySelector('rect') as Element).animationName).toBe('wave')
  },
})

/** It takes the colour of the text around it, also in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** All of them together, with the keyboard. */
export const AllOnPaper = meta.story({
  name: 'All on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Spinners />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const AllOnMidnight = AllOnPaper.extend({ name: 'All on Midnight', globals: { ground: 'night' } })
