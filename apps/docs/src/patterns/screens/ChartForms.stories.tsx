import { expect, fireEvent, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, viewParameters } from '../../views/frame.tsx'
import { ChartForms } from './ChartForms.tsx'

/* On the docs page each story gets a window of its own. That window is as wide as the docs page, so only the
 * stories for tests check the width. */
const meta = preview.meta({
  title: 'Patterns/Screens/Chart forms',
  parameters: { grounds: ['paper', 'night'], ...viewParameters, docs: { story: { inline: false, height: '900px' } } },
})

const titles = [
  'Twice as many people report as a year ago',
  'Answers now arrive within the goal of 4 hours',
  'Fake delivery notices rose before the holidays',
  'Most reports are not an attack, and that is fine',
  'Monday morning is the busiest time',
  'Two teams would gain most from a short lesson',
] as const

/** Six questions of an administrator, and the form that answers each. The headline says the answer, the line below it what is counted. */
export const Six = meta.story({
  name: 'Six questions',
  globals: atWidth.wide,
  render: () => <ChartForms />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('figure')).toHaveLength(6)
    for (const name of titles) await expect(canvas.getByRole('figure', { name })).toBeVisible()
  },
})

export const Wide = Six.extend({ tags: ['test-only'], name: 'At 1280px', play: () => expectView(1280) })
export const Dark = Six.extend({ tags: ['test-only'], name: 'Dark', globals: onMidnight.wide, play: () => expectView(1280) })
export const Narrow = Six.extend({ tags: ['test-only'], name: 'At 320px', globals: atWidth.narrow, play: () => expectView(320) })
export const NarrowDark = Six.extend({ tags: ['test-only'], name: 'At 320px, dark', globals: onMidnight.narrow, play: () => expectView(320) })

/** Every line chart is one stop for Tab. The arrow keys themselves need a real keyboard: packages/ui/tests/browser/chart-media.test.tsx. */
export const Reading = meta.story({
  tags: ['test-only'],
  name: 'Reading the lines, and the numbers',
  globals: atWidth.wide,
  render: () => <ChartForms />,
  play: async ({ canvas }) => {
    const sentences = [
      ['January: 18 of 100 people. A year before: 12.', 'December: 36 of 100 people. A year before: 18.'],
      ['January: 9.5 hours. The goal is 4.', 'December: 3.8 hours. The goal is 4.'],
    ] as const
    for (const [name, [first, last]] of [
      [titles[0], sentences[0]],
      [titles[1], sentences[1]],
    ] as const) {
      const slider = canvas.getByRole('slider', { name })
      await userEvent.tab()
      await expect(slider).toHaveFocus()
      await expect(slider).toHaveAttribute('aria-valuetext', last)
      await fireEvent.change(slider, { target: { value: '0' } })
      await expect(slider).toHaveAttribute('aria-valuetext', first)
      await expect(canvas.getByText(first)).toBeVisible()

      await userEvent.tab()
      const figure = within(canvas.getByRole('figure', { name }))
      await expect(figure.getByRole('button', { name: 'Show the numbers' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await expect(within(await figure.findByRole('table')).getAllByRole('row')).toHaveLength(13)
    }
  },
})

/** The strongest fill marks the busiest hours, and each number is there without it. */
export const Numbers = meta.story({
  tags: ['test-only'],
  name: 'Every number is text',
  globals: atWidth.wide,
  render: () => <ChartForms />,
  play: async ({ canvas }) => {
    const grid = canvas.getByRole('table', { name: 'Reports by weekday and time' })
    const monday = within(grid).getByRole('row', { name: /^Monday/ })
    const values = within(monday).getAllByRole('cell')
    await expect(values.map(({ textContent }) => textContent)).toEqual(['31', '88', '34', '52', '12'])
    const teams = canvas.getByRole('table', { name: 'Test emails reported, by team' })
    await expect(within(teams).getByRole('row', { name: /^Sales/ })).toHaveTextContent('39%')
    const flow = within(canvas.getByRole('figure', { name: titles[3] }))
    await expect(flow.getAllByRole('listitem')).toHaveLength(7)
    await expect(flow.getByText('214 · 23%')).toBeVisible()
  },
})
