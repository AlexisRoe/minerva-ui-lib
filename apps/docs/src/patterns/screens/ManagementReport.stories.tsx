import { expect, spyOn, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, viewParameters } from '../../views/frame.tsx'
import { ManagementReport } from './ManagementReport.tsx'

/* On the docs page each story gets a window of its own. That window is as wide as the docs page, so only the
 * stories for tests check the width. */
const meta = preview.meta({
  title: 'Patterns/Screens/Management report',
  parameters: { grounds: ['paper', 'night'], ...viewParameters, docs: { story: { inline: false, height: '900px' } } },
})

/** It reads from top to bottom: the message, three figures, what to do next, and then the proof. */
export const Report = meta.story({
  name: 'Report for management',
  globals: atWidth.wide,
  render: () => <ManagementReport />,
  play: async ({ canvas }) => {
    const order = canvas.getAllByRole('heading').map(({ textContent }) => textContent)
    await expect(order).toEqual([
      'More people help, and they get an answer sooner',
      'What we suggest next',
      'Twice as many people report as a year ago',
      'Answers now arrive within the goal of 4 hours',
      'Most reports are not an attack, and that is fine',
      'Fake delivery notices rose before the holidays',
      'Two teams would gain most from a short lesson',
      'How we count',
    ])
  },
})

export const Wide = Report.extend({ tags: ['test-only'], name: 'At 1280px', play: () => expectView(1280) })
export const Dark = Report.extend({ tags: ['test-only'], name: 'Dark', globals: onMidnight.wide, play: () => expectView(1280) })
export const Narrow = Report.extend({ tags: ['test-only'], name: 'At 320px', globals: atWidth.narrow, play: () => expectView(320) })
export const NarrowDark = Report.extend({ tags: ['test-only'], name: 'At 320px, dark', globals: onMidnight.narrow, play: () => expectView(320) })

/** The button opens the print window of the browser, with the keyboard too. */
export const Print = meta.story({
  tags: ['test-only'],
  name: 'Printing',
  globals: atWidth.wide,
  render: () => <ManagementReport />,
  play: async ({ canvas }) => {
    const print = spyOn(window, 'print').mockImplementation(() => undefined)
    try {
      await userEvent.tab()
      await expect(canvas.getByRole('button', { name: 'Print or save as PDF' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await expect(print).toHaveBeenCalledOnce()
    } finally {
      print.mockRestore()
    }
  },
})

/** Teams only, small ones together, and the report says so to people who don't know Minerva. */
export const Teams = meta.story({
  tags: ['test-only'],
  name: 'Teams, never individuals',
  globals: atWidth.wide,
  render: () => <ManagementReport />,
  play: async ({ canvas }) => {
    const table = within(canvas.getByRole('table', { name: 'Test emails reported, by team' }))
    await expect(table.getAllByRole('row')).toHaveLength(6)
    await expect(canvas.getByText(/Minerva shows teams, never individuals/)).toBeVisible()
  },
})
