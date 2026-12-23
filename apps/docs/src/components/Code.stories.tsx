import { Code } from 'minerva-ui-lib/components/code'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Code',
  component: Code,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex w-72 flex-col gap-4 font-body text-body font-light">
      <p>
        The header <Code>Reply-To</Code> names another address.
      </p>
      <p className="rounded-xl bg-card p-6 shadow-card">
        Sent through <Code>mail-relay-04.finance.internal.accounts.example.com</Code>
      </p>
    </div>
  )
}

/** Monospaced, and a long value breaks instead of leaving its box. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(getComputedStyle(canvas.getByText('Reply-To')).fontFamily).toContain('Roboto Mono')
  const long = canvas.getByText(/^mail-relay/)
  await expect(long.getClientRects().length).toBeGreaterThan(1)
  await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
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
