import { Toggle } from 'minerva-ui-lib/components/toggle'
import { ListFilterIcon } from 'minerva-ui-lib/icons'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Toggle',
  component: Toggle,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Toggle variant="outline">Unread only</Toggle>
      <Toggle defaultPressed>Large text</Toggle>
      <Toggle disabled>Compact</Toggle>
    </div>
  )
}

/** Enter and Space turn it on and off, and on looks clearly different from off. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const toggle = canvas.getByRole('button', { name: 'Unread only' })
  const on = getComputedStyle(canvas.getByRole('button', { name: 'Large text', pressed: true })).backgroundColor
  await userEvent.tab()
  await expect(toggle).toHaveFocus()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await userEvent.keyboard('{Enter}')
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await waitFor(() => expect(getComputedStyle(toggle).backgroundColor).toBe(on))
  await userEvent.keyboard(' ')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await waitFor(() => expect(getComputedStyle(toggle).backgroundColor).not.toBe(on))
}

/** Changes what people see, and stands alone. The words stay the same when it is on. */
export const OnPaper = meta.story({
  name: 'Standing alone',
  globals: { ground: 'paper' },
  render: () => <Toggle variant="outline">Unread only</Toggle>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Unread only', pressed: false })).toHaveAttribute('data-variant', 'outline')
  },
})

/** Without an edge, for a toggle among other controls, such as in a toolbar. `defaultPressed` turns it on at first. */
export const InToolbar = meta.story({
  name: 'In a toolbar',
  render: () => <Toggle defaultPressed>Large text</Toggle>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Large text', pressed: true })).toHaveAttribute('data-variant', 'default')
  },
})

/** When there is no room for words and the icon is well known. It needs an `aria-label`. */
export const IconOnly = meta.story({
  name: 'Icon only',
  render: () => (
    <Toggle variant="outline" aria-label="Show filters">
      <ListFilterIcon />
    </Toggle>
  ),
  play: async ({ canvasElement }) => {
    const { width, height } = within(canvasElement).getByRole('button', { name: 'Show filters' }).getBoundingClientRect()
    await expect([width, height]).toEqual([36, 36])
  },
})

/** When the app needs to know the state, for example to filter a list: `pressed` with `onPressedChange`. */
export const Controlled = meta.story({
  name: 'Filtering a list',
  render: function UnreadReports() {
    const [unreadOnly, setUnreadOnly] = useState(false)
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Toggle variant="outline" pressed={unreadOnly} onPressedChange={setUnreadOnly}>
          Unread only
        </Toggle>
        <p role="status">{unreadOnly ? '2 unread reports' : '14 reports'}</p>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('status')).toHaveTextContent('14 reports')
    await userEvent.click(canvas.getByRole('button', { name: 'Unread only' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('2 unread reports')
    await expect(canvas.getByRole('button', { name: 'Unread only' })).toHaveAttribute('aria-pressed', 'true')
  },
})

/** When there is nothing to switch yet, with the reason beside it. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" disabled aria-describedby="unread-reason">
        Unread only
      </Toggle>
      <p id="unread-reason" className="font-body text-label font-normal">
        You have read every report.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Unread only' })
    await expect(toggle).toBeDisabled()
    await expect(toggle).toHaveAccessibleDescription('You have read every report.')
  },
})

/** The same toggle in a Midnight view. */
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
