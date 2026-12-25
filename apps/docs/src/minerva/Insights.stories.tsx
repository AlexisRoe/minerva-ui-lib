import { Insight, Insights } from 'minerva-ui-lib/minerva/insights'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/Insights', component: Insights, parameters: { layout: 'padded', grounds: ['paper', 'night'] } })

const box = (element: Element) => element.getBoundingClientRect()
const parts = (root: Element, name: string): Element[] => [...root.querySelectorAll(`[data-slot="${name}"]`)]
const different = (numbers: number[]): number => new Set(numbers.map(Math.round)).size

/** Every card has the same height, the figures of one row stand level, and nothing runs out of its card. */
async function expectCards(canvasElement: HTMLElement, count: number): Promise<void> {
  const cards = parts(canvasElement, 'stat-card')
  await expect(cards).toHaveLength(count)
  const width = box(slot(canvasElement, 'insights') as Element).width
  const columns = width < 768 ? 1 : count === 3 ? 3 : count === 4 && width >= 1024 ? 4 : 2
  await expect(different(cards.map((card) => box(card).top))).toBe(Math.ceil(count / columns))
  if (columns === 1) await expect(different(cards.map((card) => box(card).height))).toBe(1)
  for (let first = 0; first < count; first += columns) {
    const row = cards.slice(first, first + columns)
    await expect(different(row.map((card) => box(card).height))).toBe(1)
    await expect(different(row.map((card) => box(slot(card, 'stat-card-content') as Element).top))).toBe(1)
  }
  for (const card of cards) {
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    for (const part of card.querySelectorAll('h2, p:not(.sr-only)')) await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth)
    const line = slot(card, 'sparkline')
    if (line) await expect(box(line).width).toBeGreaterThanOrEqual(96)
  }
}

/** At the top of an overview that people come back to. The line answers "more or less than before?", and a card without one keeps its figure in the same place. */
export const Three = meta.story({
  name: 'Three cards',
  globals: { ground: 'paper' },
  render: () => (
    <Insights>
      <Insight
        title="Reported emails"
        description="By all teams"
        value="912"
        trend={[58, 61, 66, 64, 72, 78, 70, 69, 84, 92, 97, 101]}
        trendLabel="Rising since March"
      />
      <Insight
        title="Attacks found"
        description="In reported emails"
        value="214"
        trend={[12, 11, 12, 13, 15, 15, 15, 16, 17, 22, 24, 30]}
        trendLabel="Rising since October"
      />
      <Insight title="Waiting" description="Reports without an answer today" value="21" />
    </Insights>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Reported emails', 'Attacks found', 'Waiting'])
    await expectCards(canvasElement, 3)
    // The line stands beside the figure, and the words for it come after the figure.
    const [first] = parts(canvasElement, 'stat-card') as [Element]
    const value = slot(first, 'stat-card-value') as Element
    await expect(box(slot(first, 'sparkline') as Element).left).toBeGreaterThan(box(value).right)
    await expect(value.nextElementSibling).toHaveTextContent('Rising since March')
    // The figures of all cards stand at the same height above the lower edge, with and without a line.
    await expect(different(parts(canvasElement, 'stat-card').map((card) => box(card).bottom - box(slot(card, 'stat-card-value') as Element).bottom))).toBe(1)
    await expectMeasures(value, { type: '44px / 900 / 48px / -1.2px', padding: '0px' })
    // Nothing in it can be pressed, so Tab passes it.
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement)).toBe(false)
  },
})

/** When one question needs one answer. */
export const One = meta.story({
  name: 'One card',
  render: () => (
    <Insights>
      <Insight title="Reported emails" description="By all teams, this year" value="912" trend={[84, 92, 97, 101]} trendLabel="Rising since September" />
    </Insights>
  ),
  play: async ({ canvasElement }) => expectCards(canvasElement, 1),
})

/** The most for one row. Where four are too narrow, they stand in pairs. */
export const Four = meta.story({
  name: 'Four cards',
  render: () => (
    <Insights>
      <Insight title="Reported emails" description="By all teams" value="912" trend={[58, 72, 69, 101]} trendLabel="Rising since March" />
      <Insight title="Attacks found" description="In reported emails" value="214" trend={[12, 15, 16, 30]} trendLabel="Rising since October" />
      <Insight title="Time to an answer" description="In hours, on average" value="3.8" trend={[9.5, 7, 5.2, 3.8]} trendLabel="Falling since January" />
      <Insight title="Waiting" description="Reports without an answer today" value="21" />
    </Insights>
  ),
  play: async ({ canvasElement }) => expectCards(canvasElement, 4),
})

/** While the figures are on their way. The names are known already, and the cards keep their size. */
export const Loading = meta.story({
  render: () => (
    <Insights>
      <Insight title="Reported emails" description="By all teams" loading />
      <Insight title="Waiting" description="Reports without an answer today" value="21" />
    </Insights>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectCards(canvasElement, 2)
    await expect(canvas.getByText('Loading the figure')).toBeInTheDocument()
    const [loading, ready] = parts(canvasElement, 'stat-card') as [Element, Element]
    await expect(loading).toHaveAttribute('aria-busy', 'true')
    await expect(ready).not.toHaveAttribute('aria-busy')
    await expect(box(slot(loading, 'skeleton') as Element).height).toBe(box(slot(ready, 'stat-card-value') as Element).height)
    await expect(box(loading).height).toBe(box(ready).height)
  },
})

/** In a language with long words, and with large figures. A line that has no room beside its figure moves below it. */
export const LongWords = meta.story({
  name: 'Long names and large figures',
  render: () => (
    <Insights lang="de">
      <Insight
        title="Durchschnittsbearbeitungszeit"
        description="Unternehmenskommunikationsabteilung eingeschlossen, in Arbeitsstunden"
        value="3,8"
        trend={[9, 7, 5, 4]}
        trendLabel="Sinkt seit Januar"
      />
      <Insight title="Meldungen" description="Alle Teams" value="123.456.789.012.345" trend={[1, 2, 3, 4]} trendLabel="Steigt seit März" />
      <Insight title="Offen" description="Heute" value="21" />
    </Insights>
  ),
  play: async ({ canvasElement }) => expectCards(canvasElement, 3),
})

export const LongWordsNarrow = LongWords.extend({
  name: 'Long names and large figures at 320px',
  tags: ['test-only'],
  globals: { viewport: { value: 'w320', isRotated: false } },
})

export const LongWordsWide = LongWords.extend({
  name: 'Long names and large figures at 1280px',
  tags: ['test-only'],
  globals: { viewport: { value: 'w1280', isRotated: false } },
})

/** One value, only zeros and equal values, as in the first weeks of a new installation. */
export const FewValues = meta.story({
  name: 'Few or equal values',
  render: () => (
    <Insights>
      <Insight title="First month" description="One value" value="21" trend={[21]} trendLabel="Counted since December" />
      <Insight title="Attacks found" description="Always zero" value="0" trend={[0, 0, 0, 0]} trendLabel="None so far" />
      <Insight title="Waiting" description="The same each month" value="7" trend={[7, 7, 7, 7]} trendLabel="Unchanged since August" />
    </Insights>
  ),
  play: async ({ canvasElement }) => {
    await expectCards(canvasElement, 3)
    await expect(parts(canvasElement, 'sparkline-end')).toHaveLength(3)
  },
})

/** The same cards in the dark mode. */
export const Dark = Three.extend({
  name: 'Three cards, dark',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => expectCards(canvasElement, 3),
})
