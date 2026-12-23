import { Container } from 'minerva-ui-lib/components/container'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Container',
  component: Container,
  parameters: { layout: 'fullscreen', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <Container render={<main />} className="py-4 font-body text-body font-light">
      <p className="rounded-xl bg-card p-6 shadow-card">The content column is centred and at most 1152px wide.</p>
    </Container>
  )
}

/** Centred, never wider than the design allows, and with room at the sides. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const main = within(canvasElement).getByRole('main')
  const { left, right, width } = main.getBoundingClientRect()
  await expect(width).toBeLessThanOrEqual(1152)
  await expect(Math.abs(left - (document.documentElement.clientWidth - right))).toBeLessThanOrEqual(1)
  await expect(getComputedStyle(main).paddingLeft).toBe(window.innerWidth >= 640 ? '24px' : '16px')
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
