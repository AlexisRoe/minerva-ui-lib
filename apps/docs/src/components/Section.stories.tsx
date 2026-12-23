import { Container } from 'minerva-ui-lib/components/container'
import { Section } from 'minerva-ui-lib/components/section'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Section',
  component: Section,
  parameters: { layout: 'fullscreen', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="font-body text-body font-light">
      {(['lg', 'md', 'sm'] as const).map((size) => (
        <Section key={size} size={size} aria-labelledby={`title-${size}`} className="border-b border-border">
          <Container>
            <h2 id={`title-${size}`}>Section {size}</h2>
          </Container>
        </Section>
      ))}
    </div>
  )
}

/** Three named regions with the design's space above and below. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  for (const [size, space] of [
    ['lg', '96px'],
    ['md', '80px'],
    ['sm', '48px'],
  ]) {
    const { paddingTop, paddingBottom } = getComputedStyle(canvas.getByRole('region', { name: `Section ${size}` }))
    await expect([paddingTop, paddingBottom]).toEqual([space, space])
  }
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
