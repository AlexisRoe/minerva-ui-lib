import { type Landmark, MetricsBar, MetricsComparison, MetricsList } from 'minerva-ui-lib/minerva/metrics-bar'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/MetricsBar', component: MetricsComparison, parameters: { layout: 'padded', grounds: ['paper', 'night'] } })

const people: readonly Landmark[] = [
  { name: 'A village', shortName: 'Village', value: 1_000 },
  { name: 'A town', shortName: 'Town', value: 20_000 },
  { name: 'A big city', shortName: 'City', value: 1_000_000 },
  { name: 'A large country', shortName: 'Country', value: 80_000_000 },
  { name: 'The whole world', shortName: 'World', value: 8_000_000_000 },
]

const shown = (element: Element): boolean => element.getClientRects().length > 0
const parts = (root: Element, name: string): Element[] => [...root.querySelectorAll(`[data-slot="${name}"]`)].filter(shown)

/** No name on the scale touches another, and nothing leaves the drawing. */
async function expectApart(canvasElement: HTMLElement): Promise<void> {
  const [drawing] = parts(canvasElement, 'metrics-bar-drawing')
  if (!drawing) return
  const edge = drawing.getBoundingClientRect()
  const boxes = parts(canvasElement, 'metrics-bar-name').map((name) => name.getBoundingClientRect())
  for (const [index, box] of boxes.entries()) {
    await expect(box.left).toBeGreaterThanOrEqual(edge.left - 1)
    await expect(box.right).toBeLessThanOrEqual(edge.right + 1)
    for (const other of boxes.slice(index + 1)) {
      await expect(box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top).toBe(true)
    }
  }
}

/** What a screen reader gets: each row once, in order, and nothing of the scale. */
async function expectRows(canvasElement: HTMLElement, rows: readonly string[]): Promise<void> {
  const items = within(canvasElement).getAllByRole('listitem')
  await expect(
    items.map((item) =>
      [...item.childNodes]
        .map((node) => node.textContent?.trim())
        .filter(Boolean)
        .join(' '),
    ),
  ).toEqual(rows)
  for (const part of canvasElement.querySelectorAll('[data-slot="metrics-bar-name"], [data-slot="metrics-bar-label"]')) {
    await expect(part.closest('[aria-hidden="true"]')).not.toBeNull()
  }
}

const read = [
  'A village 1,000',
  'A town 20,000',
  'You stand out among 84,000',
  'A big city 1,000,000',
  'A large country 80,000,000',
  'The whole world 8,000,000,000',
]

/** For one figure that means little alone. The scale gives a feeling for it, and the list the exact numbers. On a phone only the list shows. */
export const Comparison = meta.story({
  name: 'Scale and list',
  globals: { ground: 'paper' },
  render: () => (
    <div className="max-w-2xl">
      <MetricsComparison value={84_000} label="You" rowLabel="You stand out among" landmarks={people} scale="log" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectRows(canvasElement, read)
    await expectApart(canvasElement)
    const comparison = slot(canvasElement, 'metrics-comparison') as HTMLElement
    const wide = comparison.getBoundingClientRect().width >= 448
    await expect(shown(slot(canvasElement, 'metrics-comparison-scale') as Element)).toBe(wide)
    await expect(parts(canvasElement, 'metrics-bar-name')).toHaveLength(wide ? 5 : 0)
    await expect(comparison.querySelector('[style]')).toBeNull()
    await expectMeasures(canvasElement.querySelector('[data-own]'), { fill: '#000000', ink: '#FFFFFF', padding: '10px 12px' })
    // Nothing in it can be pressed, so Tab passes it.
    await userEvent.tab()
    await expect(comparison.contains(document.activeElement)).toBe(false)
  },
})

/** Where the exact numbers do not matter, such as beside a text. Screen readers still get them as a list. */
export const Scale = meta.story({
  name: 'Only the scale',
  render: () => (
    <div className="max-w-2xl">
      <MetricsBar value={84_000} label="You" landmarks={people} scale="log" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const items = within(canvasElement).getAllByRole('listitem')
    await expect(items.map((item) => item.textContent)).toEqual([
      'A village: 1,000',
      'A town: 20,000',
      'You: 84,000',
      'A big city: 1,000,000',
      'A large country: 80,000,000',
      'The whole world: 8,000,000,000',
    ])
    await expect(within(canvasElement).getByText('Each step is ten times the one before.')).toBeVisible()
    await expectApart(canvasElement)
  },
})

/** Where people look up the numbers, or where there is little room. */
export const List = meta.story({
  name: 'Only the list',
  render: () => (
    <div className="max-w-md">
      <MetricsList value={84_000} label="You" rowLabel="You stand out among" landmarks={people} />
    </div>
  ),
  play: async ({ canvasElement }) => expectRows(canvasElement, read),
})

/** For figures of a similar size, also below zero. The line is filled from zero to the value, as a bar in a chart. */
export const BelowZero = meta.story({
  name: 'Zero and below',
  render: () => (
    <div className="max-w-2xl">
      <MetricsComparison
        value={-0.12}
        label="This month"
        landmarks={[
          { name: 'The worst month', shortName: 'Worst', value: -0.4 },
          { name: 'No change', shortName: 'None', value: 0 },
          { name: 'The best month', shortName: 'Best', value: 0.35 },
        ]}
        format={{ style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 0 }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => expectApart(canvasElement),
})

/** A value above every landmark extends the line. In the list it is the last row. */
export const Outside = meta.story({
  name: 'Above every landmark',
  render: () => (
    <div className="max-w-2xl">
      <MetricsComparison
        value={95}
        label="Your team"
        landmarks={[
          { name: 'All teams', shortName: 'All', value: 40 },
          { name: 'The goal', shortName: 'Goal', value: 60 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectRows(canvasElement, ['All teams 40', 'The goal 60', 'Your team 95'])
    await expectApart(canvasElement)
  },
})

/** Names that would touch move to a second line. Where that is full too, the scale leaves them out, and the list has them all. */
export const Crowded = meta.story({
  name: 'Eight landmarks close together',
  render: () => (
    <div className="max-w-2xl">
      <MetricsComparison
        value={51_000}
        label="Your town"
        landmarks={[
          { name: 'Exampleton', value: 42_000 },
          { name: 'Sampleford', value: 45_000 },
          { name: 'Placeholder Bay', value: 46_000 },
          { name: 'Little Testing', value: 48_000 },
          { name: 'Mockbury', value: 50_000 },
          { name: 'Upper Dummy', value: 53_000 },
          { name: 'Port Invented', value: 55_000 },
          { name: 'Nowhere Hill', value: 58_000 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(9)
    // A landmark without room for its name has a shorter mark.
    const marks = parts(canvasElement, 'metrics-bar-landmark')
    await expect(marks.filter((mark) => mark.getAttribute('y2') === '100%')).toHaveLength(parts(canvasElement, 'metrics-bar-name').length)
    await expectApart(canvasElement)
  },
})

/** In a language with long words. A name on the scale is cut where it has no room, and wraps in the list. */
export const LongWords = meta.story({
  name: 'Long words',
  render: () => (
    <div className="max-w-2xl" lang="de">
      <MetricsComparison
        value={123_456_789.5}
        label="Ihre Organisation"
        rowLabel="Ihre Organisation unterscheidet sich von"
        scale="log"
        landmarks={[
          { name: 'Eine durchschnittliche Verbandsgemeinde', shortName: 'Verbandsgemeinde', value: 12_000 },
          { name: 'Eine Landeshauptstadt', shortName: 'Landeshauptstadt', value: 600_000 },
          { name: 'Alle Kommunikationsabteilungsbeschäftigten zusammen', value: 9_000_000 },
          { name: 'Die gesamte Weltbevölkerung', shortName: 'Weltbevölkerung', value: 8_000_000_000 },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectApart(canvasElement)
    for (const row of parts(canvasElement, 'metrics-list-row')) await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
  },
})

/** Broken figures from a server: they are named, stay in the list, and do not move the others. */
export const Broken = meta.story({
  name: 'Broken figures',
  tags: ['test-only'],
  render: () => (
    <MetricsComparison
      value={Number.NaN}
      label="You"
      landmarks={[
        { name: 'A town', shortName: 'Town', value: 20_000 },
        { name: 'Not counted', value: Number.NaN },
        { name: 'A town', shortName: 'Town', value: 20_000 },
        { name: 'A village', shortName: 'Village', value: 1_000 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await expectRows(canvasElement, ['A village 1,000', 'A town 20,000', 'A town 20,000', 'Not counted no value', 'You no value'])
    await expect(slot(canvasElement, 'metrics-bar-fill')).toBeNull()
    await expectApart(canvasElement)
  },
})

/** The same comparison in the dark mode. */
export const Dark = Comparison.extend({
  name: 'Scale and list, dark',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => expectRows(canvasElement, read),
})
