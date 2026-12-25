import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Section } from 'minerva-ui-lib/components/section'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Section',
  component: Section,
  parameters: { layout: 'fullscreen', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="font-body text-body font-normal">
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

/** The standard band of a website: one idea, with a heading that names the region. */
export const Large = meta.story({
  name: 'Large',
  render: () => (
    <Section aria-labelledby="large">
      <Container>
        <Heading level={2} id="large">
          Report easily
        </Heading>
      </Container>
    </Section>
  ),
  play: async ({ canvas }) => expectMeasures(canvas.getByRole('region', { name: 'Report easily' }), { padding: '96px 0px' }),
})

/** Where two bands belong together, such as an introduction and its features. */
export const Medium = meta.story({
  name: 'Medium',
  render: () => (
    <Section size="md" aria-labelledby="medium">
      <Container>
        <Heading level={2} id="medium">
          See the risk
        </Heading>
      </Container>
    </Section>
  ),
  play: async ({ canvas }) => expectMeasures(canvas.getByRole('region', { name: 'See the risk' }), { padding: '80px 0px' }),
})

/** Only for the Inspect view, where people examine an email and need everything close. */
export const Small = meta.story({
  name: 'Small',
  globals: { ground: 'night' },
  render: () => (
    <Section size="sm" aria-labelledby="small">
      <Container>
        <Heading level={2} id="small">
          Findings
        </Heading>
      </Container>
    </Section>
  ),
  play: async ({ canvas }) => expectMeasures(canvas.getByRole('region', { name: 'Findings' }), { padding: '48px 0px' }),
})

/** All sizes together. */
export const OnPaper = meta.story({
  name: 'Sizes on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = OnPaper.extend({
  name: 'Sizes on Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})
