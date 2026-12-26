/* HexView in a contrast theme and on paper: what is chosen and what is marked must still show. */

import { HexView } from 'minerva-ui-lib/security'
import { I18nextProvider } from 'react-i18next'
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
const styleOf = (selector: string): CSSStyleDeclaration => getComputedStyle(document.querySelector(selector) as Element)
const byte = (offset: number): CSSStyleDeclaration => styleOf(`td[data-offset="${offset}"]`)
const character = (offset: number): CSSStyleDeclaration => styleOf(`span[data-offset="${offset}"]`)

/** Bytes 0 and 1 are chosen, 1 and 2 are marked. */
async function show(size = 300): Promise<void> {
  render(
    <I18nextProvider i18n={testI18n()}>
      <HexView
        fileName="invoice.pdf"
        bytes={Uint8Array.from({ length: size }, (_, index) => 0x41 + (index % 20))}
        markedRanges={[{ offset: 1, length: 2, label: 'A strange place' }]}
      />
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('grid')).toBeInTheDocument()
  await userEvent.tab()
  await userEvent.keyboard('{Shift>}')
  await userEvent.keyboard('{ArrowRight}')
  await userEvent.keyboard('{/Shift}')
}

it('has the highlight of a contrast theme on both sides, and keeps the line of a mark', async () => {
  await emulate('', true)
  await show()
  for (const style of [byte(0), byte(1), character(0), character(1)])
    expect([style.backgroundColor, style.color]).toEqual([system('Highlight'), system('HighlightText')])
  for (const style of [byte(2), byte(3), character(2), character(3)]) expect(style.backgroundColor).not.toBe(system('Highlight'))
  // The line of a mark is seen on the highlight and beside it.
  expect([byte(1).textDecorationLine, byte(0).textDecorationLine]).toEqual(['underline', 'none'])
  expect([byte(2).borderBottomWidth, byte(2).borderBottomColor]).toEqual(['2px', system('CanvasText')])
  expect(byte(3).borderBottomWidth).toBe('0px')
})

it('prints black on white from the dark ground, with choice, marks and range, and without buttons', async () => {
  document.documentElement.dataset.ground = 'night'
  await show()
  await emulate('print', false)
  expect([byte(0).backgroundColor, byte(0).color, byte(0).printColorAdjust]).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'exact'])
  expect([byte(2).backgroundColor, byte(2).color]).toEqual(['rgb(230, 230, 230)', 'rgb(0, 0, 0)'])
  await expect.element(page.getByText('300 bytes, bytes 0 to 255 shown')).toBeVisible()
  await expect.element(page.getByText(/2 bytes chosen: 41 42/)).toBeVisible()
  await expect.element(page.getByText('A strange place')).toBeVisible()
  await expect.element(page.getByRole('button')).not.toBeInTheDocument()
})

it.each([1280, 320])('fits on a sheet of paper from a window of %dpx', async (width) => {
  await page.viewport(width, 800)
  await show()
  await emulate('print', false)
  const section = document.querySelector<HTMLElement>('[data-slot="hex-view"]') as HTMLElement
  // A4 with the margins of Chrome, and the padding of an app around the view.
  section.style.width = '640px'
  const grid = page.getByRole('grid').element()
  expect(grid.getBoundingClientRect().width).toBeLessThanOrEqual(640)
  expect(section.scrollWidth).toBeLessThanOrEqual(640)
  // Two digits are 17px wide: the numbers do not run into each other.
  expect(Number.parseFloat(byte(20).width)).toBeGreaterThanOrEqual(20)
  await page.viewport(1280, 800)
})
