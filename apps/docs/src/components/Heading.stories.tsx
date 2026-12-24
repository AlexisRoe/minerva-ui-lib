import { Heading } from 'minerva-ui-lib/components/heading'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Heading',
  component: Heading,
  parameters: { layout: 'padded', grounds: ['paper', 'night'] },
})

/** The size follows the level, and below 20px it is never the heavy display style. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const headings = within(canvasElement).getAllByRole('heading')
  const looks = headings.map((h) => [h.tagName, getComputedStyle(h).fontSize, getComputedStyle(h).fontWeight])
  await expect(looks).toEqual([
    ['H1', '64px', '600'],
    ['H1', '48px', '600'],
    ['H2', '32px', '600'],
    ['H3', '20px', '600'],
    ['H4', '18px', '300'],
  ])
}

const expectLook = async (heading: HTMLElement, look: string[]): Promise<void> => {
  await expect([heading.tagName, getComputedStyle(heading).fontSize, getComputedStyle(heading).fontWeight]).toEqual(look)
}

/** The title of a page in an application. Level 1 for the outline, but smaller than on a website. */
export const PageTitle = meta.story({
  name: 'Title of an application page',
  render: () => (
    <Heading level={1} size="h3">
      Reported emails
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H1', '32px', '600']),
})

/** The parts of a page. Without `size`, the look follows the level. */
export const Levels = meta.story({
  name: 'Parts of a page',
  render: () => (
    <div className="flex flex-col gap-6">
      <Heading level={2}>Reported emails</Heading>
      <Heading level={3}>Last week</Heading>
      <Heading level={4}>Invoice from a new sender</Heading>
    </div>
  ),
})

/** The first headline of a website. Use it once. */
export const Display = meta.story({
  name: 'Size: display',
  render: () => (
    <Heading level={1} size="display">
      Report easily
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H1', '64px', '600']),
})

/** The first headline of a website when it is too long for `display`. */
export const DisplayAlt = meta.story({
  name: 'Size: display-alt',
  render: () => (
    <Heading level={1} size="display-alt">
      Reported in seconds, examined with care
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H1', '57px', '600']),
})

/** A band of a website. */
export const BandHeadline = meta.story({
  name: 'Size: h2',
  render: () => (
    <Heading level={2} size="h2">
      See the risk
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H2', '48px', '600']),
})

/** A highlighted sentence that heads the part of a page below it. If it heads nothing, use `Text` with `size="quote"`. */
export const Quote = meta.story({
  name: 'Size: quote',
  render: () => (
    <Heading level={2} size="quote">
      A mistake leads to a lesson, not to blame.
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H2', '24px', '600']),
})

/** A small heading inside a card, when the card has more than one part. */
export const Lead = meta.story({
  name: 'Size: lead',
  render: () => (
    <Heading level={3} size="lead">
      Invoice from a new sender
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H3', '18px', '300']),
})

/** Each level in its own size, and the largest size, in a Midnight view. */
export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="flex flex-col gap-6">
      <Heading level={1} size="display">
        Report easily
      </Heading>
      <Heading level={1}>See the risk</Heading>
      <Heading level={2}>Reported emails</Heading>
      <Heading level={3}>Last week</Heading>
      <Heading level={4}>Invoice from a new sender</Heading>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnPaper = OnMidnight.extend({
  name: 'On Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  play: async ({ canvasElement }) => check(canvasElement),
})
