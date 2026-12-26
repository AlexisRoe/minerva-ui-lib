/* The calendar and the date fields in a contrast theme and on paper: what is chosen must still show. */

import { MinervaProviders } from 'minerva-ui-lib/app'
import { Calendar } from 'minerva-ui-lib/components/calendar'
import { DatePicker } from 'minerva-ui-lib/components/date-picker'
import { afterEach, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

/** What a system colour is here. */
function system(color: string): string {
  const probe = document.createElement('span')
  probe.style.cssText = `forced-color-adjust: none; color: ${color}`
  document.body.append(probe)
  const { color: found } = getComputedStyle(probe)
  probe.remove()
  return found
}

const styleOf = (name: string): CSSStyleDeclaration => getComputedStyle(page.getByRole('button', { name, exact: true }).element())

async function show(): Promise<void> {
  render(
    <MinervaProviders i18n={testI18n()}>
      <Calendar mode="range" today="2026-10-14" value={{ start: '2026-10-06', end: '2026-10-08' }} blocked={['2026-10-20']} />
      <DatePicker aria-label="First day" defaultValue="2026-10-01" />
    </MinervaProviders>,
  )
  await expect.element(page.getByRole('grid')).toBeInTheDocument()
}

it('marks the period with the highlight of a contrast theme, and keeps the edges', async () => {
  await emulate('', true)
  await show()
  for (const name of ['Tuesday, October 6, 2026, first day', 'Wednesday, October 7, 2026, in the period', 'Thursday, October 8, 2026, last day'])
    expect([styleOf(name).backgroundColor, styleOf(name).color]).toEqual([system('Highlight'), system('HighlightText')])
  // The button has the highlight. The cell around it, which has aria-selected, stays as it is.
  const chosenCell = getComputedStyle(
    page.getByRole('button', { name: 'Tuesday, October 6, 2026, first day', exact: true }).element().closest('td') as HTMLElement,
  )
  expect(chosenCell.backgroundColor).not.toBe(system('Highlight'))
  expect(chosenCell.borderTopColor).not.toBe(system('Highlight'))
  const other = styleOf('Friday, October 9, 2026')
  expect(other.backgroundColor).not.toBe(system('Highlight'))
  expect(styleOf('Wednesday, October 14, 2026, today').textDecorationLine).toBe('underline')
  expect(styleOf('Tuesday, October 20, 2026').color).toBe(system('GrayText'))
  const cell = page.getByRole('button', { name: 'Friday, October 9, 2026', exact: true }).element().closest('td') as HTMLElement
  expect([getComputedStyle(cell).borderTopStyle, getComputedStyle(cell).borderTopWidth]).toEqual(['solid', '1px'])
})

it('shows a wrong date with a thick line in a contrast theme', async () => {
  await emulate('', true)
  await show()
  const input = page.getByRole('textbox', { name: 'First day' })
  await userEvent.fill(input, '02/31/2026')
  await userEvent.tab()
  await expect.element(input).toHaveAttribute('aria-invalid', 'true')
  expect(getComputedStyle(input.element()).outlineWidth).toBe('2px')
  await expect.element(page.getByText('February 2026 has only 28 days', { exact: false })).toBeVisible()
})

it('prints black on white from the dark ground, with the period and the date', async () => {
  document.documentElement.dataset.ground = 'night'
  await show()
  await emulate('print', false)
  const [first, between, other] = [
    styleOf('Tuesday, October 6, 2026, first day'),
    styleOf('Wednesday, October 7, 2026, in the period'),
    styleOf('Friday, October 9, 2026'),
  ]
  // The fill of a day changes over 120ms.
  await expect.poll(() => [first.backgroundColor, first.color]).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)'])
  await expect.poll(() => [between.backgroundColor, between.color]).toEqual(['rgb(230, 230, 230)', 'rgb(0, 0, 0)'])
  await expect.poll(() => other.color).toBe('rgb(0, 0, 0)')
  const input = page.getByRole('textbox', { name: 'First day' })
  await expect.element(input).toHaveValue('10/01/2026')
  expect(getComputedStyle(input.element()).color).toBe('rgb(0, 0, 0)')
})
