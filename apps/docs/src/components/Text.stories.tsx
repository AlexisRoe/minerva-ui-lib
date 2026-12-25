import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Text',
  component: Text,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** The four sizes for running text, all light. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const texts = [/^Your team/, /^Three of/, /^Last report/, /^Times are/].map((text) => canvas.getByText(text))
  await expect(texts.map((t) => getComputedStyle(t).fontSize)).toEqual(['18px', '16px', '14px', '12px'])
  await expect(new Set(texts.map((t) => getComputedStyle(t).fontWeight))).toEqual(new Set(['400']))
  await expect(texts.at(-1)?.tagName).toBe('SPAN')
}

/** Anything people read, above all when it is longer than two lines. */
export const Body = meta.story({
  name: 'Body',
  render: () => <Text className="max-w-prose">Three of them were suspicious. Your security team has removed them from every inbox.</Text>,
})

/** The one supporting sentence under a headline. */
export const Lead = meta.story({
  name: 'Lead',
  render: () => <Text size="lead">Your team reported 12 emails.</Text>,
})

/** Short text beside controls, in lists and in tables. */
export const Label = meta.story({
  name: 'Label',
  render: () => <Text size="label">Last report: Monday, 9:41</Text>,
})

/** A short addition that nobody needs in order to go on. */
export const Caption = meta.story({
  name: 'Caption',
  render: () => <Text size="caption">Times are in your time zone.</Text>,
})

/** One or two explaining sentences beside something more important. Never for what people have to act on. */
export const Muted = meta.story({
  name: 'Less important',
  render: () => <Text className="text-muted-foreground">You can change this later in the settings.</Text>,
})

/** One sentence that people should remember. It heads nothing, so it is no `Heading`. */
export const Quote = meta.story({
  name: 'A highlighted sentence',
  render: () => (
    <Text size="quote" className="max-w-prose">
      A mistake leads to a lesson, not to blame.
    </Text>
  ),
  play: async ({ canvas }) => {
    const { fontSize, fontWeight } = getComputedStyle(canvas.getByText(/^A mistake/))
    await expect([fontSize, fontWeight]).toEqual(['24px', '900'])
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
})

/** What a value is called, and the value. The two look different, so neither needs a heavier weight. */
export const NameAndValue = meta.story({
  name: 'A name and its value',
  render: () => (
    <div className="flex w-72 items-baseline justify-between gap-4 border-t border-border pt-4">
      <Text size="name">Your ID</Text>
      <Text size="data">9f2c-41d8</Text>
    </div>
  ),
  play: async ({ canvas }) => {
    const name = getComputedStyle(canvas.getByText('Your ID'))
    const value = getComputedStyle(canvas.getByText('9f2c-41d8'))
    await expect([name.fontSize, name.fontWeight, name.textTransform]).toEqual(['12px', '700', 'uppercase'])
    await expect([value.fontSize, value.fontWeight, value.textTransform]).toEqual(['14px', '400', 'none'])
    await expect(value.fontFamily).toContain('Roboto Mono')
  },
})

/**
 * Everything that would be medium in another design: a small heading, a name, a value, and one strong
 * word in a sentence.
 */
export const Emphasis = meta.story({
  name: 'Emphasis without a medium weight',
  render: () => (
    <section className="flex w-72 flex-col gap-4 sm:w-96">
      <Heading level={2} size="lead">
        How strong this signal is
      </Heading>
      <Text>
        Few browsers share it, so it makes yours <strong>easy to recognise</strong>.
      </Text>
      <ul className="flex list-none flex-col border-t border-border">
        {[
          ['Screen size', '4.8 bits'],
          ['Time zone', '3.1 bits'],
        ].map(([name, value]) => (
          <li key={name} className="flex items-baseline justify-between gap-4 border-b border-border py-3">
            <Text size="name">{name}</Text>
            <Text size="data">{value}</Text>
          </li>
        ))}
      </ul>
    </section>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('heading')).fontWeight).toBe('700')
    await expect(getComputedStyle(canvas.getByText('easy to recognise')).fontWeight).toBe('700')
  },
})

export const EmphasisDark = Emphasis.extend({ name: 'Emphasis, dark', tags: ['test-only'], globals: { ground: 'night' } })

/** Every size in the dark mode. The last one is a `<span>`, for text inside another element. */
export const OnMidnight = meta.story({
  name: 'Sizes, dark',
  globals: { ground: 'night' },
  render: () => (
    <div className="flex w-72 flex-col gap-4 sm:w-96">
      <Text size="lead">Your team reported 12 emails.</Text>
      <Text>Three of them were suspicious. Your security team has removed them from every inbox.</Text>
      <Text size="label">Last report: Monday, 9:41</Text>
      <Text size="caption" render={<span />}>
        Times are in your time zone.
      </Text>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnPaper = OnMidnight.extend({
  name: 'Sizes, light',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  play: async ({ canvasElement }) => check(canvasElement),
})
