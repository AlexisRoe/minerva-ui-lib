import { expect, fireEvent, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, viewParameters } from '../../views/frame.tsx'
import { InsightsPage } from './Insights.tsx'

/* The page scrolls by itself, so on the docs page each story gets a window of its own. That window is as wide as
 * the docs page, so only the stories for tests check the width. */
const meta = preview.meta({
  title: 'Patterns/Screens/Insights',
  parameters: { grounds: ['paper', 'night'], ...viewParameters, docs: { story: { inline: false, height: '900px' } } },
})

/** Three figures first, then the reasons. One choice of the period at the top counts for everything below it. */
export const Year = meta.story({
  name: 'The last 12 months',
  globals: atWidth.wide,
  render: () => <InsightsPage />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '12 months' })).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByText('All teams, the last 12 months, until 24 December 2026')).toBeVisible()
    await expect(canvas.getAllByRole('figure')).toHaveLength(5)
  },
})

export const Wide = Year.extend({ tags: ['test-only'], name: 'At 1280px', play: () => expectView(1280) })
export const Dark = Year.extend({ tags: ['test-only'], name: 'Dark', globals: onMidnight.wide, play: () => expectView(1280) })
export const Narrow = Year.extend({ tags: ['test-only'], name: 'At 320px', globals: atWidth.narrow, play: () => expectView(320) })
export const NarrowDark = Year.extend({ tags: ['test-only'], name: 'At 320px, dark', globals: onMidnight.narrow, play: () => expectView(320) })

/** Everything that shows a figure, each as its text. */
const parts = (canvasElement: HTMLElement): string[] =>
  [...canvasElement.querySelectorAll('[data-slot="stat-card"], [data-slot="chart-figure"]')].map((part) => part.textContent)

/** With the keyboard: the period changes each card and each chart, also what somebody had chosen in one. */
export const Period = meta.story({
  tags: ['test-only'],
  name: 'Another period changes everything',
  globals: atWidth.wide,
  render: () => <InsightsPage />,
  play: async ({ canvas, canvasElement }) => {
    const year = parts(canvasElement)
    await expect(year).toHaveLength(8)
    const people = (): HTMLElement => canvas.getAllByRole('slider')[0] as HTMLElement
    await fireEvent.change(people(), { target: { value: '2' } })
    await expect(people()).toHaveAttribute('aria-valuetext', 'March: 21 of 100 people. A year before: 13.')

    const quarter = canvas.getByRole('button', { name: '3 months' })
    quarter.focus()
    await userEvent.keyboard('{Enter}')
    await expect(quarter).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByRole('status')).toHaveTextContent('All teams, the last 3 months, until 24 December 2026')
    for (const [at, part] of parts(canvasElement).entries()) await expect(part).not.toBe(year[at])
    await expect(people()).toHaveAttribute('aria-valuetext', 'Week from December 21: 16 of 100 people. A year before: 8.')

    // The numbers of a chart are the ones of the period too.
    const figure = within(canvas.getAllByRole('figure')[0] as HTMLElement)
    await userEvent.click(figure.getByRole('button', { name: 'Show the numbers' }))
    await expect(within(await figure.findByRole('table')).getAllByRole('row')).toHaveLength(14)

    // One period is always chosen.
    await userEvent.click(quarter)
    await expect(quarter).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(canvas.getByRole('button', { name: '12 months' }))
    // Back to the year, with nothing chosen in the charts.
    await expect(people()).toHaveAttribute('aria-valuetext', 'December: 36 of 100 people. A year before: 18.')
  },
})

/** Teams in alphabetical order, never by result, and small teams together, so that no figure points to a person. */
export const Teams = meta.story({
  tags: ['test-only'],
  name: 'Teams, never individuals',
  globals: atWidth.wide,
  render: () => <InsightsPage />,
  play: async ({ canvas }) => {
    const table = within(canvas.getByRole('table', { name: 'Test emails reported, by team' }))
    const cells = table
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getAllByRole('cell')[0]?.textContent ?? '')
    const names = cells.map((cell) => cell.replace(/\d+ people$/, ''))
    await expect(names).toEqual(['Finance', 'Operations', 'Sales', 'Support', 'Three small teams, together'])
    for (const cell of cells) await expect(Number(/(\d+) people$/.exec(cell)?.[1])).toBeGreaterThanOrEqual(5)
    await expect(canvas.getByText(/teams, never individuals/)).toBeVisible()
  },
})
