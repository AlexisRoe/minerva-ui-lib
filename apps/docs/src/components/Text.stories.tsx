import { Text } from 'minerva-ui-lib/components/text'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Text',
  component: Text,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex w-72 flex-col gap-4 sm:w-96">
      <Text size="lead">Your team reported 12 emails.</Text>
      <Text>Three of them were suspicious. Your security team has removed them from every inbox.</Text>
      <Text size="label">Last report: Monday, 9:41</Text>
      <Text size="caption" render={<span />}>
        Times are in your time zone.
      </Text>
    </div>
  )
}

/** Four sizes, all light. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const texts = [/^Your team/, /^Three of/, /^Last report/, /^Times are/].map((text) => canvas.getByText(text))
  await expect(texts.map((t) => getComputedStyle(t).fontSize)).toEqual(['18px', '16px', '14px', '12px'])
  await expect(new Set(texts.map((t) => getComputedStyle(t).fontWeight))).toEqual(new Set(['300']))
  await expect(texts.at(-1)?.tagName).toBe('SPAN')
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
