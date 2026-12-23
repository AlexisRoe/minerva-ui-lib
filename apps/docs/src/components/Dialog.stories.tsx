import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  // The dialog renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

function ReleaseDialog({ showCloseButton }: { showCloseButton?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Release email</DialogTrigger>
      <DialogContent showCloseButton={showCloseButton}>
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
    // The close button in the corner comes last.
    await expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus()
    await userEvent.tab()
    await expect(keep).toHaveFocus()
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

/** The X closes it, so a dialog that only informs needs no button in the footer. */
export const CloseButton = meta.story({
  name: 'Closed with the X',
  render: () => <ReleaseDialog />,
  play: async ({ canvasElement }) => {
    const dialog = await openWithKeyboard(canvasElement)
    const close = within(dialog).getByRole('button', { name: 'Close' })
    await waitFor(() => expect(dialog).toBeVisible())
    const corner = () => [
      dialog.getBoundingClientRect().right - close.getBoundingClientRect().right,
      close.getBoundingClientRect().top - dialog.getBoundingClientRect().top,
    ]
    // After the opening animation.
    await waitFor(() => expect(corner().map(Math.round)).toEqual([16, 16]))
    await userEvent.click(close)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

export const WithoutCloseButton = meta.story({
  name: 'Without the X',
  render: () => <ReleaseDialog showCloseButton={false} />,
  play: async ({ canvasElement }) => {
    const dialog = await openWithKeyboard(canvasElement)
    await expect(within(dialog).getAllByRole('button')).toHaveLength(2)
  },
})

const onDelete = fn()

function DeleteDialog() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog variant="alert" open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary" />}>Delete email</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this email?</DialogTitle>
          <DialogDescription>
            It is removed from 12 inboxes. This cannot be undone.{' '}
            <a href="#policy" className="underline">
              Read the policy
            </a>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Keep email</DialogClose>
          <Button
            variant="destructive"
            onClick={() => {
              onDelete()
              setOpen(false)
            }}
          >
            Delete email
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

async function openAlert(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.tab()
  await expect(within(canvasElement).getByRole('button', { name: 'Delete email' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('alertdialog', { name: 'Delete this email?' })
}

/** Focus starts on the least harmful action, although a link comes first (spec 6.3). */
export const Alert = meta.story({
  name: 'Alert, keyboard',
  globals: { ground: 'paper' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear()
    const dialog = await openAlert(canvasElement)
    await expect(dialog).toHaveAccessibleDescription(/cannot be undone/)
    await expect(within(dialog).queryByRole('button', { name: 'Close' })).toBeNull()
    const keep = within(dialog).getByRole('button', { name: 'Keep email' })
    const remove = within(dialog).getByRole('button', { name: 'Delete email' })
    await waitFor(() => expect(keep).toHaveFocus())
    await userEvent.tab()
    await expect(remove).toHaveFocus()
    // A click outside, after the fade, does not dismiss the question.
    await waitFor(() => expect(dialog).toBeVisible())
    await userEvent.click(document.querySelector('[data-slot="dialog-overlay"]') as Element)
    await expect(dialog).toHaveAttribute('data-open')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'Delete email' })).toHaveFocus()
    await expect(onDelete).not.toHaveBeenCalled()
  },
})

/** The action runs once, and the app closes the dialog. */
export const AlertConfirmed = meta.story({
  name: 'Alert, confirmed',
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear()
    const dialog = await openAlert(canvasElement)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete email' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(onDelete).toHaveBeenCalledTimes(1)
  },
})

/** Left open, so axe and the contrast check run on it. Error red with a white label (ADR 0024). */
export const AlertOnPaper = meta.story({
  name: 'Alert on Paper',
  globals: { ground: 'paper' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    const remove = within(await openAlert(canvasElement)).getByRole('button', { name: 'Delete email' })
    await expect(getComputedStyle(remove).backgroundColor).toBe('rgb(198, 40, 40)')
    await expect(getComputedStyle(remove).color).toBe('rgb(255, 255, 255)')
  },
})

/** Night Error with a Night Card label, and the night focus ring on both buttons. */
export const AlertOnMidnight = meta.story({
  name: 'Alert on Midnight',
  globals: { ground: 'night' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    const dialog = await openAlert(canvasElement)
    const keep = within(dialog).getByRole('button', { name: 'Keep email' })
    const remove = within(dialog).getByRole('button', { name: 'Delete email' })
    await expect(getComputedStyle(remove).backgroundColor).toBe('rgb(249, 112, 102)')
    await expect(getComputedStyle(remove).color).toBe('rgb(21, 20, 46)')
    await waitFor(() => expect(keep).toHaveFocus())
    await expect(getComputedStyle(keep).boxShadow).toContain('rgb(44, 43, 90) 0px 0px 0px 4px')
    await userEvent.tab()
    await expect(getComputedStyle(remove).boxShadow).toContain('rgb(44, 43, 90) 0px 0px 0px 4px')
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
        <p>No title.</p>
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

/** An alert without a way out logs an error too. */
export const MissingWayOut = meta.story({
  name: 'Development error: alert without DialogClose',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Dialog variant="alert">
      <DialogTrigger render={<Button variant="secondary" />}>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete this email?</DialogTitle>
        <Button variant="destructive">Delete email</Button>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    await screen.findByRole('alertdialog')
    const error = console.error as unknown as { mock: { calls: unknown[][] }; mockClear: () => void }
    await waitFor(() => expect(error.mock.calls.flat().join(' ')).toContain('has no DialogClose'))
    error.mockClear()
    await userEvent.keyboard('{Escape}')
  },
})
