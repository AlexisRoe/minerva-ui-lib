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
import { Text } from 'minerva-ui-lib/components/text'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Toasts, useUndoToast } from '../views/frame.tsx'

const meta = preview.meta({
  title: 'Patterns/Confirm and undo',
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

type State = 'In quarantine.' | 'Released.' | 'Deleted.'

/** What can be taken back happens at once and offers Undo. Only what cannot be taken back asks first. */
function Actions() {
  const [state, setState] = useState<State>('In quarantine.')
  const [open, setOpen] = useState(false)
  const showUndo = useUndoToast()
  function release(): void {
    setState('Released.')
    showUndo('Email released', 'It is back in 12 inboxes.', () => setState('In quarantine.'))
  }
  return (
    <div className="flex w-72 flex-col gap-4 rounded-xl bg-card p-6 text-card-foreground shadow-card">
      <Text role="status">{state}</Text>
      <div className="flex flex-wrap gap-2.5">
        <Button onClick={release}>Release email</Button>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger render={<Button variant="ghost" />}>Delete email</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this email?</AlertDialogTitle>
              <AlertDialogDescription>It is removed from 12 inboxes. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep email</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setState('Deleted.')
                  setOpen(false)
                }}
              >
                Delete email
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

const View = () => (
  <Toasts>
    <Actions />
  </Toasts>
)

export const Undo = meta.story({
  name: 'Undo',
  render: () => <View />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Release email' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('Released.')
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('In quarantine.')
  },
})

async function ask({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  await userEvent.click(within(canvasElement).getByRole('button', { name: 'Delete email' }))
  const dialog = await screen.findByRole('alertdialog', { name: 'Delete this email?' })
  await waitFor(() => expect(dialog).toBeVisible())
  // The harmless way has focus.
  await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Keep email' })).toHaveFocus())
}

export const ConfirmOnPaper = meta.story({ name: 'Confirm on Paper', globals: { ground: 'paper' }, render: () => <View />, play: ask })
export const ConfirmOnMidnight = meta.story({ name: 'Confirm on Midnight', globals: { ground: 'night' }, render: () => <View />, play: ask })
