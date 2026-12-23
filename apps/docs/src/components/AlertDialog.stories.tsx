import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'minerva-ui-lib/components/alert-dialog'
import { Button } from 'minerva-ui-lib/components/button'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/AlertDialog',
  component: AlertDialog,
  // The dialog renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

const onDelete = fn()

function DeleteDialog() {
  const [open, setOpen] = useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="secondary" />}>Delete email</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this email?</AlertDialogTitle>
          <AlertDialogDescription>
            It is removed from 12 inboxes. This cannot be undone.{' '}
            <a href="#policy" className="underline">
              Read the policy
            </a>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep email</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              onDelete()
              setOpen(false)
            }}
          >
            Delete email
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

async function openWithKeyboard(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.tab()
  await expect(within(canvasElement).getByRole('button', { name: 'Delete email' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('alertdialog', { name: 'Delete this email?' })
}

/** Focus starts on the least harmful action, although a link comes first (spec 6.3). */
export const OnPaper = meta.story({
  name: 'Confirm on Paper',
  globals: { ground: 'paper' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear()
    const dialog = await openWithKeyboard(canvasElement)
    await expect(dialog).toHaveAccessibleDescription(/cannot be undone/)
    const keep = within(dialog).getByRole('button', { name: 'Keep email' })
    const remove = within(dialog).getByRole('button', { name: 'Delete email' })
    await waitFor(() => expect(keep).toHaveFocus())
    await userEvent.tab()
    await expect(remove).toHaveFocus()
    // A click outside, after the fade, does not dismiss the question.
    await waitFor(() => expect(dialog).toBeVisible())
    await userEvent.click(document.querySelector('[data-slot="alert-dialog-overlay"]') as Element)
    await expect(dialog).toHaveAttribute('data-open')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'Delete email' })).toHaveFocus()
    await expect(onDelete).not.toHaveBeenCalled()
  },
})

/** The action runs once, and the app closes the dialog. */
export const Confirmed = meta.story({
  name: 'Action confirmed',
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear()
    const dialog = await openWithKeyboard(canvasElement)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete email' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(onDelete).toHaveBeenCalledTimes(1)
  },
})

/** Left open, so axe and the contrast check run on it. Error red with a white label (ADR 0024). */
export const OpenOnPaper = meta.story({
  name: 'Open on Paper',
  globals: { ground: 'paper' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    const remove = within(await openWithKeyboard(canvasElement)).getByRole('button', { name: 'Delete email' })
    await expect(getComputedStyle(remove).backgroundColor).toBe('rgb(198, 40, 40)')
    await expect(getComputedStyle(remove).color).toBe('rgb(255, 255, 255)')
  },
})

/** Night Error with a Night Card label, and the night focus ring on both buttons. */
export const OpenOnMidnight = meta.story({
  name: 'Open on Midnight',
  globals: { ground: 'night' },
  render: () => <DeleteDialog />,
  play: async ({ canvasElement }) => {
    const dialog = await openWithKeyboard(canvasElement)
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

/** In development, a missing title and a missing cancel button each log an error. */
export const MissingParts = meta.story({
  name: 'Development error: no title, no cancel',
  // For the tests only: the built Storybook is a production build, which logs nothing.
  tags: ['!dev', '!autodocs'],
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="secondary" />}>Open</AlertDialogTrigger>
      <AlertDialogContent aria-label="Untitled">
        <AlertDialogAction>Delete email</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    await screen.findByRole('alertdialog')
    const error = console.error as unknown as { mock: { calls: unknown[][] }; mockClear: () => void }
    await waitFor(() => expect(error.mock.calls.flat().join(' ')).toContain('AlertDialogContent has no AlertDialogTitle'))
    await expect(error.mock.calls.flat().join(' ')).toContain('AlertDialogContent has no AlertDialogCancel')
    error.mockClear()
    await userEvent.keyboard('{Escape}')
  },
})
