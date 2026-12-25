import { Button } from 'minerva-ui-lib/components/button'
import { ButtonGroup, ButtonGroupSeparator } from 'minerva-ui-lib/components/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { ChevronDownIcon } from 'minerva-ui-lib/icons'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/ButtonGroup',
  component: ButtonGroup,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Email">
        <Button variant="secondary">Previous</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Next</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Size" orientation="vertical">
        <Button variant="secondary">Larger</Button>
        <ButtonGroupSeparator orientation="horizontal" />
        <Button variant="secondary">Smaller</Button>
      </ButtonGroup>
    </div>
  )
}

/** Named groups, round only at their outer corners, and Tab stops at every button. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('group', { name: 'Email' })).toBeVisible()
  const corners = (name: string) => getComputedStyle(canvas.getByRole('button', { name })).borderRadius
  await expect(corners('Previous')).toBe('12px 0px 0px 12px')
  await expect(corners('Next')).toBe('0px 12px 12px 0px')
  await expect(corners('Larger')).toBe('12px 12px 0px 0px')
  await expect(corners('Smaller')).toBe('0px 0px 12px 12px')
  // Secondary buttons share one border. Theirs lie on each other, and nothing else adds to the line.
  const box = (name: string) => canvas.getByRole('button', { name }).getBoundingClientRect()
  await expect(box('Previous').right - box('Next').left).toBeCloseTo(1, 1)
  await expect(box('Larger').bottom - box('Smaller').top).toBeCloseTo(1, 1)
  for (const name of ['Previous', 'Next', 'Larger', 'Smaller']) {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name })).toHaveFocus()
  }
}

/** Two actions on the same thing, such as moving through the reported emails one by one. */
export const OnPaper = meta.story({
  name: 'Two actions',
  globals: { ground: 'paper' },
  render: () => (
    <ButtonGroup aria-label="Email">
      <Button variant="secondary">Previous</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary">Next</Button>
    </ButtonGroup>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(within(canvasElement).getByRole('group', { name: 'Email' })).getAllByRole('button')).toHaveLength(2)
  },
})

/** One main action, with a few related ones behind the arrow. */
export const WithMenu = meta.story({
  name: 'With a menu',
  parameters: { a11y: { context: 'body' } },
  render: () => (
    <ButtonGroup aria-label="Release">
      <Button variant="secondary">Release email</Button>
      <ButtonGroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger render={<IconButton variant="secondary" aria-label="More ways to release" />}>
          <ChevronDownIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Release to one person</DropdownMenuItem>
          <DropdownMenuItem>Release and tell the reporter</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const main = canvas.getByRole('button', { name: 'Release email' })
    const more = canvas.getByRole('button', { name: 'More ways to release' })
    // Joined into one shape, and equally high.
    await expect(getComputedStyle(main).borderRadius).toBe('12px 0px 0px 12px')
    await expect(getComputedStyle(more).borderRadius).toBe('0px 12px 12px 0px')
    await expect(more.getBoundingClientRect().height).toBe(main.getBoundingClientRect().height)
    await userEvent.tab()
    await userEvent.tab()
    await expect(more).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Release to one person' })).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  },
})

/** Where the page is narrow, or the actions mean up and down. Set `orientation` on the lines too, to `horizontal`. */
export const Vertical = meta.story({
  render: () => (
    <ButtonGroup aria-label="Text size" orientation="vertical">
      <Button variant="secondary">Larger</Button>
      <ButtonGroupSeparator orientation="horizontal" />
      <Button variant="secondary">Smaller</Button>
    </ButtonGroup>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('group', { name: 'Text size' })).toHaveAttribute('data-orientation', 'vertical')
  },
})

/** `disabled` on the group switches off every button at once. Write the reason beside it. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <ButtonGroup aria-label="Email" aria-describedby="email-reason" disabled>
        <Button variant="secondary">Previous</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Next</Button>
      </ButtonGroup>
      <p id="email-reason" className="font-body text-label font-normal">
        This is the only reported email.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled()
    // Dimmed as one, like a single disabled button.
    await expect(getComputedStyle(canvas.getByRole('group')).opacity).toBe('0.5')
  },
})

/** A button that is disabled itself, in a disabled group, is not dimmed twice. A quiet group keeps its line. */
export const EdgeCases = meta.story({
  name: 'Edge cases',
  tags: ['test-only'],
  render: () => (
    <div className="flex items-start gap-6">
      <ButtonGroup aria-label="Off" disabled>
        <Button variant="secondary" disabled>
          First
        </Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Second</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Quiet">
        <Button variant="ghost">Third</Button>
        <ButtonGroupSeparator />
        <Button variant="ghost">Fourth</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Without a line">
        <Button variant="secondary">Fifth</Button>
        <Button variant="secondary">Sixth</Button>
      </ButtonGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = (name: string) => canvas.getByRole('button', { name })
    await expect(getComputedStyle(button('First')).opacity).toBe('1')
    await expect(getComputedStyle(button('Second')).opacity).toBe('1')
    const gap = (left: string, right: string) => button(right).getBoundingClientRect().left - button(left).getBoundingClientRect().right
    await expect(gap('Third', 'Fourth')).toBeCloseTo(1, 1)
    await expect(gap('Fifth', 'Sixth')).toBeCloseTo(-1, 1)
  },
})

/** The same group in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** All of them together, with the keyboard. */
export const AllOnPaper = meta.story({
  name: 'All on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const AllOnMidnight = AllOnPaper.extend({ name: 'All on Midnight', globals: { ground: 'night' } })
