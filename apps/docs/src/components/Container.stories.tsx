import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Section } from 'minerva-ui-lib/components/section'
import { Text } from 'minerva-ui-lib/components/text'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Container',
  component: Container,
  parameters: { layout: 'fullscreen', grounds: ['paper', 'night'] },
})

/** Centred, never wider than the design allows, and with room at the sides. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const main = within(canvasElement).getByRole('main')
  const { left, right, width } = main.getBoundingClientRect()
  await expect(getComputedStyle(main).maxWidth).toBe('1280px')
  await expect(width).toBeLessThanOrEqual(1280)
  await expect(Math.abs(left - (document.documentElement.clientWidth - right))).toBeLessThanOrEqual(1)
  await expect(getComputedStyle(main).paddingLeft).toBe(window.innerWidth >= 640 ? '24px' : '16px')
}

/** Around the content of every page. Rendered as `<main>`, it is also the page's main landmark. */
export const OnPaper = meta.story({
  name: 'The content of a page',
  globals: { ground: 'paper' },
  render: () => (
    <Container render={<main />} className="py-4 font-body text-body font-normal">
      <p className="rounded-xl bg-card p-6 shadow-card">The content column is centred and at most 1280px wide.</p>
    </Container>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** For a page that people read, such as documentation. Short lines are easier to follow. */
export const TextPage = meta.story({
  name: 'A page of text',
  render: () => (
    <Container className="max-w-3xl py-4">
      <Text>
        Report an email as soon as something looks wrong. You don't have to be sure. Your security team looks at every report, and tells you what they found.
      </Text>
    </Container>
  ),
  play: async ({ canvasElement }) => {
    await expect(slot(canvasElement, 'container')?.getBoundingClientRect().width).toBeLessThanOrEqual(768)
  },
})

/** When a page has bands from edge to edge. The band brings the space above and below, the container the column. */
export const InSection = meta.story({
  name: 'Inside a band',
  render: () => (
    <Section aria-labelledby="report">
      <Container>
        <Heading level={2} id="report">
          Report easily
        </Heading>
      </Container>
    </Section>
  ),
})

/** It has no colour, so it is the same on both grounds. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})
