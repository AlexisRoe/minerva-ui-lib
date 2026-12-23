import { Heading } from 'minerva-ui-lib/components/heading'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Heading',
  component: Heading,
  parameters: { layout: 'padded', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex flex-col gap-6">
      <Heading level={1} size="display">
        Report easily
      </Heading>
      <Heading level={1}>See the risk</Heading>
      <Heading level={2}>Reported emails</Heading>
      <Heading level={3}>Last week</Heading>
      <Heading level={4}>Invoice from a new sender</Heading>
    </div>
  )
}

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
