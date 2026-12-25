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
    ['H1', '64px', '900'],
    ['H1', '44px', '900'],
    ['H2', '30px', '900'],
    ['H3', '20px', '900'],
    ['H4', '18px', '700'],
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
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H1', '30px', '900']),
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
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H1', '64px', '900']),
})

/** The first headline of a website when it is too long for `display`. */
export const DisplayAlt = meta.story({
  name: 'Size: display-alt',
  render: () => (
    <Heading level={1} size="display-alt">
      Reported in seconds, examined with care
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H1', '56px', '900']),
})

/** A band of a website. */
export const BandHeadline = meta.story({
  name: 'Size: h2',
  render: () => (
    <Heading level={2} size="h2">
      See the risk
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H2', '44px', '900']),
})

/** A highlighted sentence that heads the part of a page below it. If it heads nothing, use `Text` with `size="quote"`. */
export const Quote = meta.story({
  name: 'Size: quote',
  render: () => (
    <Heading level={2} size="quote">
      A mistake leads to a lesson, not to blame.
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H2', '24px', '900']),
})

/** A small heading inside a card, when the card has more than one part. */
export const Lead = meta.story({
  name: 'Size: lead',
  render: () => (
    <Heading level={3} size="lead">
      Invoice from a new sender
    </Heading>
  ),
  play: async ({ canvas }) => expectLook(canvas.getByRole('heading'), ['H3', '18px', '700']),
})

const Steps = () => (
  <div className="flex flex-col gap-6">
    <Heading level={1} size="display" stepDown>
      Report easily
    </Heading>
    <Heading level={2} size="display-alt" stepDown>
      Examined with care
    </Heading>
    <Heading level={2} size="h2" stepDown>
      See the risk
    </Heading>
    <Heading level={3} size="title" stepDown>
      Last week
    </Heading>
  </div>
)

const expectSizes = async (canvasElement: HTMLElement, sizes: string[]): Promise<void> => {
  const headings = within(canvasElement).getAllByRole('heading')
  await expect(headings.map((heading) => getComputedStyle(heading).fontSize)).toEqual(sizes)
}

/** For the headlines of a website, which would be too large on a phone. */
export const StepDown = meta.story({
  name: 'Smaller on phones',
  globals: { viewport: { value: 'w320', isRotated: false } },
  render: () => <Steps />,
  play: async ({ canvasElement }) => {
    await expectSizes(canvasElement, ['30px', '30px', '30px', '20px'])
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

export const StepDownTablet = StepDown.extend({
  name: 'Smaller between a phone and a desktop',
  tags: ['test-only'],
  parameters: { viewport: { options: { w700: { name: '700', styles: { width: '700px', height: '900px' } } } } },
  globals: { viewport: { value: 'w700', isRotated: false } },
  play: async ({ canvasElement }) => expectSizes(canvasElement, ['44px', '44px', '44px', '20px']),
})

export const StepDownWide = StepDown.extend({
  name: 'Full size on a desktop',
  tags: ['test-only'],
  globals: { viewport: { value: 'w1280', isRotated: false } },
  play: async ({ canvasElement }) => expectSizes(canvasElement, ['64px', '56px', '44px', '20px']),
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
