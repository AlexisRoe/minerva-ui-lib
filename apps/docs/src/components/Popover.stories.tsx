import { Button } from 'minerva-ui-lib/components/button'
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from 'minerva-ui-lib/components/popover'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Popover',
  component: Popover,
  // The popover renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

async function openWithKeyboard(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.tab()
  await expect(within(canvasElement).getByRole('button', { name: 'Why was this held?' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('dialog', { name: 'Held for review' })
}

/** A short explanation next to the thing it is about, while the page stays usable. */
export const OpenOnPaper = meta.story({
  name: 'Explanation',
  globals: { ground: 'light' },
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Why was this held?</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Held for review</PopoverTitle>
          <PopoverDescription>The sender's address was registered two days ago.</PopoverDescription>
        </PopoverHeader>
        <PopoverClose render={<Button variant="secondary" />}>Close</PopoverClose>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
  },
})

/** When one sentence explains itself: no title, but an `aria-label`, so it still has a name. */
export const TextOnly = meta.story({
  name: 'Text only, named by aria-label',
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>What is this?</PopoverTrigger>
      <PopoverContent aria-label="About the report button" side="right">
        <PopoverDescription>The report button sends an email to your security team.</PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const popover = await screen.findByRole('dialog', { name: 'About the report button' })
    await waitFor(() => expect(popover).toHaveFocus())
    await expect(getComputedStyle(popover).outlineStyle).toBe('none')
    await userEvent.click(canvasElement)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button')).toBeVisible()
  },
})

/** The same popover over a card in the dark mode. It follows the ground by itself. */
export const OpenOnMidnight = meta.story({
  name: 'On a dark card',
  globals: { ground: 'dark' },
  render: () => (
    <div className="rounded-xl bg-card p-6">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Why was this held?</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Held for review</PopoverTitle>
            <PopoverDescription>The sender's address was registered two days ago.</PopoverDescription>
          </PopoverHeader>
          <PopoverClose render={<Button variant="secondary" />}>Close</PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const popover = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(popover).backgroundColor).toBe('rgb(20, 20, 20)')
    await expect(getComputedStyle(popover).boxShadow).toContain('rgb(230, 230, 230) 0px 0px 0px 1px')
  },
})

/** Opens with the keyboard, moves focus in, closes on Escape and returns focus. */
export const Keyboard = OpenOnPaper.extend({
  tags: ['test-only'],
  name: 'Keyboard',
  play: async ({ canvasElement }) => {
    const popover = await openWithKeyboard(canvasElement)
    await expect(popover).toHaveAccessibleDescription(/two days ago/)
    await waitFor(() => expect(within(popover).getByRole('button', { name: 'Close' })).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'Why was this held?' })).toHaveFocus()
    // The close button inside works too.
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** In development, a popover without a name logs an error that says how to fix it. */
export const MissingTitle = meta.story({
  name: 'Development error: no title',
  // For the tests only: the built Storybook is a production build, which logs nothing.
  tags: ['!dev', 'test-only'],
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Open</PopoverTrigger>
      <PopoverContent>
        <PopoverClose render={<Button variant="secondary" />}>Close</PopoverClose>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    const error = console.error as unknown as { mock: { calls: unknown[][] }; mockClear: () => void }
    await waitFor(() => expect(error.mock.calls.flat().join(' ')).toContain('PopoverContent has no PopoverTitle'))
    error.mockClear()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** The same on a page from right to left. */
export const RightToLeft = Keyboard.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
