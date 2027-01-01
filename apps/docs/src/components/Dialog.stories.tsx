import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  // The dialog renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

async function openWithKeyboard(canvasElement: HTMLElement): Promise<HTMLElement> {
  const trigger = within(canvasElement).getByRole('button', { name: 'Release email' })
  await userEvent.tab()
  await expect(trigger).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('dialog', { name: 'Release this email?' })
}

/** Asks before a step with consequences. The title is the question, and each button says what it does. */
export const OnPaper = meta.story({
  name: 'Confirm, light',
  globals: { ground: 'light' },
  render: () => (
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
  ),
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
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'Release email' })).toHaveFocus()
  },
})

/** The same dialog, opened in the dark mode. It follows the ground by itself. */
export const OnMidnight = OnPaper.extend({
  name: 'Confirm, dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    const dialog = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(dialog).backgroundColor).toBe('rgb(20, 20, 20)')
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]')
    await expect(backdrop).not.toBeNull()
    await expect(getComputedStyle(backdrop as Element).backgroundColor).toBe('rgba(0, 0, 0, 0.7)')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep in quarantine' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** Left open, so axe and the contrast check run on the panel and backdrop (they run after play). */
export const OpenOnPaper = OnPaper.extend({
  tags: ['test-only'],
  name: 'Open, light',
  globals: { ground: 'light' },
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
  },
})

export const OpenOnMidnight = OnPaper.extend({
  tags: ['test-only'],
  name: 'Open, dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
  },
})

/** The X closes it, too. */
export const CloseButton = OnPaper.extend({
  tags: ['test-only'],
  name: 'Closed with the X',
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

/** When people have to pick one of the answers, but nothing is lost: take the X away. */
export const WithoutCloseButton = meta.story({
  name: 'Without the X',
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Release email</DialogTrigger>
      <DialogContent showCloseButton={false}>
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
  ),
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

/** Before something that cannot be undone. A click outside does not close it, and focus starts on the harmless answer. */
export const Alert = meta.story({
  name: 'Alert',
  globals: { ground: 'light' },
  render: function DeleteEmail() {
    const [open, setOpen] = useState(false)
    return (
      <Dialog variant="alert" open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="secondary" />}>Delete email</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this email?</DialogTitle>
            <DialogDescription>
              It is removed from 12 inboxes. This cannot be undone. <a href="#policy">Read the policy</a>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Keep email</DialogClose>
            <Button variant="destructive" onClick={() => setOpen(false)}>
              Delete email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  },
  play: async ({ canvasElement }) => {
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
  },
})

/** Escape answers no, so nothing is deleted. */
export const AlertCancelled = meta.story({
  name: 'Alert, cancelled',
  tags: ['test-only'],
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear()
    await openAlert(canvasElement)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(onDelete).not.toHaveBeenCalled()
  },
})

/** The action runs once, and the app closes the dialog. */
export const AlertConfirmed = meta.story({
  tags: ['test-only'],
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
  tags: ['test-only'],
  name: 'Alert, light',
  globals: { ground: 'light' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    const remove = within(await openAlert(canvasElement)).getByRole('button', { name: 'Delete email' })
    await expect(getComputedStyle(remove).backgroundColor).toBe('rgb(200, 30, 30)')
    await expect(getComputedStyle(remove).color).toBe('rgb(255, 255, 255)')
  },
})

/** The red of the dark mode with a dark label, and its focus ring on both buttons. */
export const AlertOnMidnight = meta.story({
  tags: ['test-only'],
  name: 'Alert, dark',
  globals: { ground: 'dark' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    const dialog = await openAlert(canvasElement)
    const keep = within(dialog).getByRole('button', { name: 'Keep email' })
    const remove = within(dialog).getByRole('button', { name: 'Delete email' })
    await expect(getComputedStyle(remove).backgroundColor).toBe('rgb(255, 122, 112)')
    await expect(getComputedStyle(remove).color).toBe('rgb(10, 10, 10)')
    await waitFor(() => expect(keep).toHaveFocus())
    await expect(getComputedStyle(keep).boxShadow).toContain('rgb(255, 255, 255) 0px 0px 0px 4px')
    await userEvent.tab()
    await expect(getComputedStyle(remove).boxShadow).toContain('rgb(255, 255, 255) 0px 0px 0px 4px')
  },
})

/** In development, a dialog without DialogTitle logs an error that says how to fix it. */
export const MissingTitle = meta.story({
  name: 'Development error: no title',
  // For the tests only: the built Storybook is a production build, which logs nothing.
  tags: ['!dev', 'test-only'],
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
  tags: ['!dev', 'test-only'],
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

/** The same on a page from right to left. */
export const RightToLeft = OpenOnPaper.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
