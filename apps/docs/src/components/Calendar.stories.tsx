import { Calendar } from 'minerva-ui-lib/components/calendar'
import { type ReactElement, useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows, expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Calendar',
  component: Calendar,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

const TODAY = '2026-10-14'
const changed = fn()

/** One day. Today is underlined, and named below the days. */
export const OneDay = meta.story({
  name: 'One day',
  render: () => <Calendar today={TODAY} defaultValue="2026-10-20" onValueChange={changed} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    changed.mockClear()
    await expect(canvas.getByRole('grid', { name: 'October 2026' })).toBeVisible()
    await expect(canvas.getByText('Today is Wednesday, October 14, 2026.')).toBeVisible()
    const chosen = canvas.getByRole('button', { name: 'Tuesday, October 20, 2026' })
    await expect(chosen).toHaveAttribute('aria-pressed', 'true')
    await expectMeasures(chosen, { fill: '#000000', ink: '#ffffff' })
    const today = canvas.getByRole('button', { name: 'Wednesday, October 14, 2026, today' })
    await expect(getComputedStyle(today).textDecorationLine).toBe('underline')
    await userEvent.click(today)
    await expect(changed).toHaveBeenLastCalledWith('2026-10-14')
    await expect(today).toHaveAttribute('aria-pressed', 'true')
    await expect(chosen).toHaveAttribute('aria-pressed', 'false')
  },
})

/** Tab reaches the days once. The arrow keys move by a day or a week, Home and End inside the week, Page Up and Page Down by a month. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  render: () => <Calendar today={TODAY} defaultValue={TODAY} onValueChange={changed} />,
  play: async ({ canvasElement, globals }) => {
    const { next, previous } = arrows(globals)
    const canvas = within(canvasElement)
    changed.mockClear()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Previous month' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Next month' })).toHaveFocus()
    await userEvent.tab()
    const hasFocus = (name: string): Promise<void> => waitFor(() => expect(canvas.getByRole('button', { name })).toHaveFocus())
    await hasFocus('Wednesday, October 14, 2026, today')
    for (const [key, name] of [
      ['{ArrowDown}', 'Wednesday, October 21, 2026'],
      [next, 'Thursday, October 22, 2026'],
      ['{Home}', 'Sunday, October 18, 2026'],
      ['{End}', 'Saturday, October 24, 2026'],
      ['{ArrowUp}', 'Saturday, October 17, 2026'],
      [previous, 'Friday, October 16, 2026'],
      ['{PageDown}', 'Monday, November 16, 2026'],
      ['{PageUp}', 'Friday, October 16, 2026'],
    ]) {
      await userEvent.keyboard(key ?? '')
      await hasFocus(name ?? '')
    }
    await userEvent.keyboard(' ')
    await expect(changed).toHaveBeenLastCalledWith('2026-10-16')
  },
})

/** The same on a page from right to left: the arrow keys go where they point. */
export const KeyboardRightToLeft = Keyboard.extend({ name: 'Keyboard, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })

function Period(): ReactElement {
  const [value, setValue] = useState<{ start: string | null; end: string | null }>({ start: '2026-10-06', end: '2026-10-16' })
  return <Calendar mode="range" today={TODAY} value={value} onValueChange={setValue} />
}

/** A period. The first press is the first day, the second one the last. */
export const APeriod = meta.story({
  name: 'A period',
  render: () => <Period />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expectMeasures(canvas.getByRole('button', { name: 'Wednesday, October 7, 2026, in the period' }), { fill: '#e6e6e6', ink: '#000000' })
    await userEvent.click(canvas.getByRole('button', { name: 'Tuesday, October 20, 2026' }))
    await expect(canvas.getAllByRole('button', { pressed: true })).toHaveLength(1)
    await userEvent.click(canvas.getByRole('button', { name: 'Thursday, October 22, 2026' }))
    await expect(canvas.getAllByRole('button', { pressed: true })).toHaveLength(3)
    await expect(canvas.getByRole('button', { name: 'Thursday, October 22, 2026, last day' })).toBeVisible()
    // Pressed again, a new period begins.
    await userEvent.click(canvas.getByRole('button', { name: 'Tuesday, October 6, 2026' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Friday, October 16, 2026' }))
  },
})

/** Several days, such as the days without a campaign. Press a day again to take it away. */
export const SeveralDays = meta.story({
  name: 'Several days',
  render: () => <Calendar mode="multiple" today={TODAY} defaultValue={['2026-10-02', '2026-10-05']} onValueChange={changed} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Thursday, October 1, 2026' }))
    await expect(changed).toHaveBeenLastCalledWith(['2026-10-01', '2026-10-02', '2026-10-05'])
    await userEvent.click(canvas.getByRole('button', { name: 'Thursday, October 1, 2026' }))
    await expect(changed).toHaveBeenLastCalledWith(['2026-10-02', '2026-10-05'])
  },
})

const isWeekend = (day: string): boolean => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay())

/** With limits: not before `min`, not after `max`, and no weekends. Say the reason beside it. */
export const Limits = meta.story({
  name: 'With limits',
  render: () => (
    <div className="flex flex-col gap-4">
      <Calendar today={TODAY} min="2026-10-12" max="2026-11-13" blocked={isWeekend} onValueChange={changed} />
      <p className="font-body text-label">Campaigns start on working days, at most a month ahead.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Friday, October 9, 2026' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Saturday, October 17, 2026' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Previous month' })).toHaveAttribute('aria-disabled', 'true')
    // Sunday cannot be chosen, so Home goes to Monday.
    canvas.getByRole('button', { name: 'Thursday, October 22, 2026' }).focus()
    await userEvent.keyboard('{Home}')
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Monday, October 19, 2026' })).toHaveFocus())
  },
})

/** Names, order and the first day of the week follow the language of the page. */
export const German = meta.story({
  name: 'In German',
  globals: { language: 'de' },
  render: () => <Calendar today={TODAY} defaultValue="2026-10-20" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('grid', { name: 'Oktober 2026' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Mittwoch, 14. Oktober 2026, heute' })).toBeVisible()
    await expect(canvasElement.querySelector('th')).toHaveTextContent('Mo')
  },
})

/** The same in French. */
export const French = German.extend({
  name: 'In French',
  tags: ['test-only'],
  globals: { language: 'fr' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('grid', { name: 'octobre 2026' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'mercredi 14 octobre 2026, aujourd’hui' })).toBeVisible()
    await expect(canvasElement.querySelector('th')).toHaveAccessibleName('lundi')
    // A long name of a day would make its column wider than the others.
    const widths = [...canvasElement.querySelectorAll('th')].map((head) => head.getBoundingClientRect().width)
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1)
  },
})

/** The same in Dutch. */
export const Dutch = German.extend({
  name: 'In Dutch',
  tags: ['test-only'],
  globals: { language: 'nl' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('grid', { name: 'oktober 2026' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'woensdag 14 oktober 2026, vandaag' })).toBeVisible()
    await expect(canvasElement.querySelector('th')).toHaveAccessibleName('maandag')
    // A long name of a day would make its column wider than the others.
    const widths = [...canvasElement.querySelectorAll('th')].map((head) => head.getBoundingClientRect().width)
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1)
  },
})

/** The same in Portuguese, as in Portugal. */
export const Portuguese = German.extend({
  name: 'In Portuguese',
  tags: ['test-only'],
  globals: { language: 'pt' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('grid', { name: 'outubro de 2026' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'quarta-feira, 14 de outubro de 2026, hoje' })).toBeVisible()
    await expect(canvasElement.querySelector('th')).toHaveAccessibleName('domingo')
    // A long name of a day would make its column wider than the others.
    const widths = [...canvasElement.querySelectorAll('th')].map((head) => head.getBoundingClientRect().width)
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1)
  },
})

/** The same in Chinese. */
export const Chinese = German.extend({
  name: 'In Chinese at 320px',
  tags: ['test-only'],
  globals: { language: 'zh', viewport: { value: 'w320', isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('grid', { name: /^2026年10月$/ })).toBeVisible()
    await expect(canvas.getByRole('button', { name: /^2026年10月14日星期三，今天$/ })).toBeVisible()
    await expect(canvasElement.querySelector('th')).toHaveAccessibleName(/^星期一$/)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same in Arabic, from right to left. */
export const Arabic = German.extend({
  name: 'In Arabic',
  tags: ['test-only'],
  globals: { language: 'ar' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('grid', { name: 'أكتوبر 2026' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'الأربعاء، 14 أكتوبر 2026، اليوم' })).toBeVisible()
    // One letter to see, the whole name to hear.
    const [first] = canvasElement.querySelectorAll('th')
    await expect(first).toHaveAccessibleName('السبت')
    await expect(first).toHaveTextContent('س')
  },
})

/** The same period in the dark mode. */
export const Dark = APeriod.extend({
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expectMeasures(canvas.getByRole('button', { name: 'Tuesday, October 6, 2026, first day' }), { fill: '#ffffff' })
  },
})
