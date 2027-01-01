import { ScrollArea, ScrollBar } from 'minerva-ui-lib/components/scroll-area'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/ScrollArea',
  component: ScrollArea,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

const senders = Array.from({ length: 20 }, (_, i) => `sender-${i + 1}@example.com`)
const weeks = Array.from({ length: 12 }, (_, i) => `Week ${i + 1}`)

function Example() {
  return (
    <div className="flex w-72 flex-col gap-6 font-body text-label font-normal">
      <ScrollArea aria-label="Senders" className="h-40 rounded-lg bg-card shadow-card">
        <ul className="flex flex-col gap-2 p-3">
          {senders.map((sender) => (
            <li key={sender}>{sender}</li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea aria-label="Weeks" className="rounded-lg bg-card shadow-card">
        <div className="flex w-max gap-4 p-3 pb-4">
          {weeks.map((week) => (
            <span key={week}>{week}</span>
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

/** A long list beside other things. The height cuts through a line, so people see that there is more. */
export const Vertical = meta.story({
  name: 'A long list',
  render: () => (
    <ScrollArea aria-label="Senders" className="h-40 w-72 rounded-lg bg-card font-body text-label font-normal shadow-card">
      <ul className="flex flex-col gap-2 p-3">
        {senders.map((sender) => (
          <li key={sender}>{sender}</li>
        ))}
      </ul>
    </ScrollArea>
  ),
})

/** For a row that has to stay one row, such as weeks in order. A table scrolls sideways by itself. */
export const Horizontal = meta.story({
  name: 'Sideways',
  render: () => (
    <ScrollArea aria-label="Weeks" className="w-72 rounded-lg bg-card font-body text-label font-normal shadow-card">
      <div className="flex w-max gap-4 p-3 pb-4">
        {weeks.map((week) => (
          <span key={week}>{week}</span>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
})

/** A list, a row, and a box where everything fits. */
export const OnPaper = meta.story({
  tags: ['test-only'],
  name: 'Light',
  globals: { ground: 'light' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The same three boxes on the dark ground. */
export const OnMidnight = OnPaper.extend({
  tags: ['test-only'],
  name: 'Dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The same on a page from right to left. */
export const RightToLeft = Horizontal.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
