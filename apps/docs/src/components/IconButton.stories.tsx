import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Tooltip, TooltipContent, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
import { ArrowUpIcon, RefreshCwIcon, TrashIcon } from 'minerva-ui-lib/icons'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/IconButton',
  component: IconButton,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const onPrint = fn()

/** An icon of the app's own. The library has none for printing. */
function PrinterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 9V3h12v6M6 18H3v-7h18v7h-3M7 14h10v7H7z" />
    </svg>
  )
}

function Example() {
  return (
    <div className="flex items-center gap-4">
      <IconButton aria-label="Print report" onClick={onPrint}>
        <PrinterIcon />
      </IconButton>
      <Tooltip>
        <TooltipTrigger render={<IconButton aria-label="Print summary" variant="secondary" />}>
          <PrinterIcon />
        </TooltipTrigger>
        <TooltipContent>Print summary</TooltipContent>
      </Tooltip>
      <IconButton aria-label="Print list" variant="primary">
        <PrinterIcon />
      </IconButton>
    </div>
  )
}

/** Each has a name and a big enough target, and Enter presses it. */
async function check(canvasElement: HTMLElement): Promise<void> {
  onPrint.mockClear()
  const canvas = within(canvasElement)
  for (const name of ['Print report', 'Print summary', 'Print list']) {
    const { width, height } = canvas.getByRole('button', { name }).getBoundingClientRect()
    await expect([width, height]).toEqual([36, 36])
  }
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Print report' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect(onPrint).toHaveBeenCalledOnce()
}

/** A quiet action that everyone knows by its icon, such as printing. `aria-label` says it in words. */
export const OnPaper = meta.story({
  name: 'Icon only',
  globals: { ground: 'paper' },
  render: () => (
    <IconButton aria-label="Print report">
      <PrinterIcon />
    </IconButton>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Print report' })).toHaveAttribute('data-variant', 'ghost')
  },
})

/** Shows the name to people who see the icon and are not sure. Use it for almost every icon button. */
export const WithTooltip = meta.story({
  name: 'With a tooltip',
  render: () => (
    <Tooltip>
      <TooltipTrigger render={<IconButton aria-label="Print report" />}>
        <PrinterIcon />
      </TooltipTrigger>
      <TooltipContent>Print report</TooltipContent>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('button', { name: 'Print report' })).toHaveFocus()
    await waitFor(() => expect(screen.getByText('Print report')).toBeVisible())
  },
})

/** For an icon that stands alone, or beside other secondary buttons, where it must be seen as a button. */
export const Secondary = meta.story({
  render: () => (
    <IconButton variant="secondary" aria-label="Check again">
      <RefreshCwIcon />
    </IconButton>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Check again' })).toHaveAttribute('data-variant', 'secondary')
  },
})

/** For the one main action, when its icon is well known, such as "Send" below a question. */
export const Primary = meta.story({
  render: () => (
    <IconButton variant="primary" aria-label="Send question">
      <ArrowUpIcon />
    </IconButton>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Send question' })).toHaveAttribute('data-variant', 'primary')
  },
})

/** Confirms something that cannot be undone. Only in a `Dialog` with `variant="alert"`, whose text names the consequence. A `Button` with words is clearer. */
export const Destructive = meta.story({
  parameters: { a11y: { context: 'body' } },
  render: () => (
    <Dialog variant="alert">
      <DialogTrigger render={<Button variant="secondary" />}>Delete email</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this email?</DialogTitle>
          <DialogDescription>It is removed from 12 inboxes. This cannot be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Keep email</DialogClose>
          <DialogClose render={<IconButton variant="destructive" aria-label="Delete email" />}>
            <TrashIcon />
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Delete email' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete this email?' })
    const remove = within(dialog).getByRole('button', { name: 'Delete email' })
    await expect(getComputedStyle(remove).backgroundColor).toBe('rgb(198, 40, 40)')
    // Focus starts on the harmless answer.
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Keep email' })).toHaveFocus())
  },
})

/** When the action is not possible yet, with the reason beside it. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton disabled aria-label="Print report" aria-describedby="print-reason">
        <PrinterIcon />
      </IconButton>
      <p id="print-reason" className="font-body text-label font-light">
        You can print the report when the check is done.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Print report' })
    await expect(button).toBeDisabled()
    await expect(button).toHaveAccessibleDescription(/when the check is done/)
  },
})

/** The same button in a Midnight view. */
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
