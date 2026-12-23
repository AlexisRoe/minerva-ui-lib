import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Tooltip, TooltipContent, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/IconButton',
  component: IconButton,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const onPrint = fn()

function Printer() {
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
        <Printer />
      </IconButton>
      <Tooltip>
        <TooltipTrigger render={<IconButton aria-label="Print summary" variant="secondary" />}>
          <Printer />
        </TooltipTrigger>
        <TooltipContent>Print summary</TooltipContent>
      </Tooltip>
      <IconButton aria-label="Print list" variant="primary">
        <Printer />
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

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})
