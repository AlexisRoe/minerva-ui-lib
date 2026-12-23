import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  // The dialog renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

function ReleaseDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Release email</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Release this email?</DialogTitle>
          <DialogDescription>It goes back to the inboxes of 12 people. You can undo this for 30 seconds.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Keep in quarantine</DialogClose>
          <DialogClose render={<Button />}>Release email</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

async function openWithKeyboard(canvasElement: HTMLElement): Promise<HTMLElement> {
  const trigger = within(canvasElement).getByRole('button', { name: 'Release email' })
  await userEvent.tab()
  await expect(trigger).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('dialog', { name: 'Release this email?' })
}

/** Opens with the keyboard, traps focus, closes on Escape and returns focus (spec 6.3). */
export const OnPaper = meta.story({
  name: 'Confirm on Paper',
  globals: { ground: 'paper' },
  render: () => <ReleaseDialog />,
  play: async ({ canvasElement }) => {
    const dialog = await openWithKeyboard(canvasElement)
    await expect(dialog).toHaveAccessibleDescription(/12 people/)
    const keep = within(dialog).getByRole('button', { name: 'Keep in quarantine' })
    const release = within(dialog).getByRole('button', { name: 'Release email' })
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    // Focus stays inside: Tab from the last button wraps to the first.
    release.focus()
    await userEvent.tab()
    await expect(keep).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(release).toHaveFocus()
    // Secondary on the white dialog takes the darker fill (DESIGN.md).
    await expect(getComputedStyle(keep).backgroundImage).toContain('rgb(247, 247, 248)')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'Release email' })).toHaveFocus()
  },
})

/** On Midnight the panel is Night Card and the backdrop 60% black (spec 5.3). */
export const OnMidnight = meta.story({
  name: 'Confirm on Midnight',
  globals: { ground: 'night' },
  render: () => <ReleaseDialog />,
  play: async ({ canvasElement }) => {
    const dialog = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(dialog).backgroundColor).toBe('rgb(21, 20, 46)')
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]')
    await expect(backdrop).not.toBeNull()
    await expect(getComputedStyle(backdrop as Element).backgroundColor).toBe('rgba(0, 0, 0, 0.6)')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep in quarantine' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** Left open, so axe and the contrast check run on the panel and backdrop (they run after play). */
export const OpenOnPaper = meta.story({
  name: 'Open on Paper',
  globals: { ground: 'paper' },
  render: () => <ReleaseDialog />,
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
  },
})

export const OpenOnMidnight = meta.story({
  name: 'Open on Midnight',
  globals: { ground: 'night' },
  render: () => <ReleaseDialog />,
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
  },
})

/** In development, a dialog without DialogTitle logs an error that says how to fix it. */
export const MissingTitle = meta.story({
  name: 'Development error: no title',
  // For the tests only: the built Storybook is a production build, which logs nothing.
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Open</DialogTrigger>
      {/* aria-label keeps the page accessible; the error asks for a visible title all the same. */}
      <DialogContent aria-label="Untitled">
        <DialogClose render={<Button variant="secondary" />}>Close</DialogClose>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    const error = console.error as unknown as { mock: { calls: unknown[][] }; mockClear: () => void }
    await waitFor(() => expect(error.mock.calls.flat().join(' ')).toContain('DialogContent has no DialogTitle'))
    error.mockClear()
    await userEvent.keyboard('{Escape}')
  },
})
