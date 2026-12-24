import { Button } from 'minerva-ui-lib/components/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: Tooltip,
  // The tooltip renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d={path} />
    </svg>
  )
}

function Toolbar() {
  return (
    <TooltipProvider>
      <div className="flex gap-2.5">
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" aria-label="Copy address" />}>
            <Icon path="M6 6h8v8H6zM3 11V3h8" />
          </TooltipTrigger>
          <TooltipContent>Copy address</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" aria-label="Report email" />}>
            <Icon path="M4 14V3h9l-2 3 2 3H4" />
          </TooltipTrigger>
          <TooltipContent side="bottom">Report email</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}

const tooltip = () => document.querySelector<HTMLElement>('[data-slot="tooltip-content"][data-open]')

/** Opens on keyboard focus, moves on with Tab, and closes on Escape without moving focus. */
export const Keyboard = meta.story({
  name: 'Keyboard',
  render: () => <Toolbar />,
  play: async ({ canvasElement }) => {
    const copy = within(canvasElement).getByRole('button', { name: 'Copy address' })
    await userEvent.tab()
    await expect(copy).toHaveFocus()
    await waitFor(() => expect(tooltip()).toHaveTextContent('Copy address'))
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toHaveTextContent('Report email'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(tooltip()).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'Report email' })).toHaveFocus()
  },
})

/** Opens on hover, and stays while the pointer is on the tooltip itself (WCAG 1.4.13). */
export const Hover = meta.story({
  name: 'Hover',
  // For the tests only: they move a real pointer. The one Storybook simulates has no position.
  tags: ['!dev', 'test-only'],
  render: () => <Toolbar />,
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole('button', { name: 'Copy address' }))
    await waitFor(() => expect(tooltip()).toBeVisible())
    await userEvent.hover(tooltip() as HTMLElement)
    await expect(tooltip()).toBeVisible()
  },
})

/** Left open, so axe and the contrast check run on it. */
export const OpenOnPaper = meta.story({
  name: 'Open on Paper',
  globals: { ground: 'paper' },
  render: () => <Toolbar />,
  play: async () => {
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toBeVisible())
    await expect(getComputedStyle(tooltip() as HTMLElement).backgroundColor).toBe('rgb(36, 36, 36)')
    await expect(screen.getByText('Copy address')).toBeVisible()
  },
})

export const OpenOnMidnight = meta.story({
  name: 'Open on Midnight',
  globals: { ground: 'night' },
  render: () => <Toolbar />,
  play: async () => {
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toBeVisible())
    await expect(getComputedStyle(tooltip() as HTMLElement).backgroundColor).toBe('rgb(255, 255, 255)')
    await expect(getComputedStyle(tooltip() as HTMLElement).color).toBe('rgb(13, 12, 39)')
  },
})
