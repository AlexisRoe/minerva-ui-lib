import { ScrollArea, ScrollBar } from 'minerva-ui-lib/components/scroll-area'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/ScrollArea',
  component: ScrollArea,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const senders = Array.from({ length: 20 }, (_, i) => `sender-${i + 1}@example.com`)

function Example() {
  return (
    <div className="flex w-72 flex-col gap-6 font-body text-label font-light">
      <ScrollArea aria-label="Senders" className="h-40 rounded-lg bg-card shadow-card">
        <ul className="flex flex-col gap-2 p-3">
          {senders.map((sender) => (
            <li key={sender}>{sender}</li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea aria-label="Weeks" className="rounded-lg bg-card shadow-card">
        <div className="flex w-max gap-4 p-3 pb-4">
          {senders.slice(0, 12).map((sender, i) => (
            <span key={sender}>Week {i + 1}</span>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <ScrollArea aria-label="Everything fits" className="h-12 rounded-lg bg-card shadow-card">
        <p className="p-3">One sender</p>
      </ScrollArea>
    </div>
  )
}

/** Tab stops at the two boxes that scroll, by name, and not at the one where everything fits. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const list = canvas.getByRole('group', { name: 'Senders' })
  const weeks = canvas.getByRole('group', { name: 'Weeks' })
  const short = canvas.getByRole('group', { name: 'Everything fits' })
  await waitFor(() => expect(canvasElement.querySelectorAll('[data-slot=scroll-area-scrollbar]')).toHaveLength(2))
  await waitFor(() => expect(short).toHaveAttribute('tabindex', '-1'))
  await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
  await expect(weeks.scrollWidth).toBeGreaterThan(weeks.clientWidth)
  await userEvent.tab()
  await expect(list).toHaveFocus()
  await userEvent.tab()
  await expect(weeks).toHaveFocus()
  await userEvent.tab()
  await expect(short).not.toHaveFocus()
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
