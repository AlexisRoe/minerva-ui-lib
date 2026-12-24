import { Button } from 'minerva-ui-lib/components/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
import { CopyIcon, FlagIcon } from 'minerva-ui-lib/icons'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: Tooltip,
  // The tooltip renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

const tooltip = () => document.querySelector<HTMLElement>('[data-slot="tooltip-content"][data-open]')

/** The names of icon buttons in a toolbar. The `TooltipProvider` shows each one at once, and every button keeps its own `aria-label`. */
export const OpenOnPaper = meta.story({
  name: 'Toolbar',
  globals: { ground: 'paper' },
  render: () => (
    <TooltipProvider>
      <div className="flex gap-2.5">
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" aria-label="Copy address" />}>
            <CopyIcon />
          </TooltipTrigger>
          <TooltipContent>Copy address</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" aria-label="Report email" />}>
            <FlagIcon />
          </TooltipTrigger>
          <TooltipContent side="bottom">Report email</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
  play: async () => {
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toBeVisible())
    await expect(getComputedStyle(tooltip() as HTMLElement).backgroundColor).toBe('rgb(36, 36, 36)')
    await expect(screen.getByText('Copy address')).toBeVisible()
  },
})

/** A short hint on one button. Without a provider it waits a moment, so it does not get in the way. */
export const Single = meta.story({
  name: 'One button',
  render: () => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="secondary" />}>Release email</TooltipTrigger>
      <TooltipContent>Back to 12 inboxes</TooltipContent>
    </Tooltip>
  ),
  play: async () => {
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toHaveTextContent('Back to 12 inboxes'))
  },
})

/** The same toolbar in a Midnight view. */
export const OpenOnMidnight = OpenOnPaper.extend({
  name: 'Toolbar on Midnight',
  globals: { ground: 'night' },
  play: async () => {
    await userEvent.tab()
    await waitFor(() => expect(tooltip()).toBeVisible())
    await expect(getComputedStyle(tooltip() as HTMLElement).backgroundColor).toBe('rgb(255, 255, 255)')
    await expect(getComputedStyle(tooltip() as HTMLElement).color).toBe('rgb(13, 12, 39)')
  },
})

/** Opens on keyboard focus, moves on with Tab, and closes on Escape without moving focus. */
export const Keyboard = OpenOnPaper.extend({
  tags: ['test-only'],
  name: 'Keyboard',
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
export const Hover = OpenOnPaper.extend({
  name: 'Hover',
  // For the tests only: they move a real pointer. The one Storybook simulates has no position.
  tags: ['!dev', 'test-only'],
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole('button', { name: 'Copy address' }))
    await waitFor(() => expect(tooltip()).toBeVisible())
    await userEvent.hover(tooltip() as HTMLElement)
    await expect(tooltip()).toBeVisible()
  },
})
