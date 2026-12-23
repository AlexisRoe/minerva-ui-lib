import { Toggle } from 'minerva-ui-lib/components/toggle'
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
