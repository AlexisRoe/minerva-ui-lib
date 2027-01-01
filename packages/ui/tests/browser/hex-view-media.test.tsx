/* HexView in a contrast theme and on paper: what is chosen must still show. */

import { HexView, type HexViewRange } from 'minerva-ui-lib/security'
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

/** Bytes 0 and 1 are chosen. */
async function show(size = 300, markedRanges?: readonly HexViewRange[]): Promise<void> {
  render(
    <I18nextProvider i18n={testI18n()}>
      <HexView fileName="invoice.pdf" bytes={Uint8Array.from({ length: size }, (_, index) => 0x41 + (index % 20))} markedRanges={markedRanges} />
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('grid')).toBeInTheDocument()
  await userEvent.tab()
  await userEvent.keyboard('{Shift>}')
  await userEvent.keyboard('{ArrowRight}')
  await userEvent.keyboard('{/Shift}')
}

it('has the highlight of a contrast theme on both sides', async () => {
  await emulate('', true)
  await show()
  for (const style of [byte(0), byte(1), character(0), character(1)])
    expect([style.backgroundColor, style.color]).toEqual([system('Highlight'), system('HighlightText')])
  for (const style of [byte(2), byte(3), character(2), character(3)]) expect(style.backgroundColor).not.toBe(system('Highlight'))
})

/** The line below a marked byte, on one of the two sides. */
const edge = (side: 'td' | 'span', offset: number): string[] => {
  const { borderBottomStyle, borderBottomWidth, borderBottomColor, content } = getComputedStyle(
    document.querySelector(`${side}[data-offset="${offset}"]`) as Element,
    '::after',
  )
  return content === 'none' ? [] : [borderBottomStyle, borderBottomWidth, borderBottomColor]
}
/** Bytes 1 and 2 are marked, 0 and 1 chosen: so there is one of each kind, and 3 is none of them. */
const signature = [{ offset: 1, length: 2, label: 'File signature' }]

it.each(['td', 'span'] as const)('tells marked, chosen and both apart without colour in a contrast theme (%s)', async (side) => {
  await emulate('', true)
  await show(300, signature)
  const background = (offset: number): string => styleOf(`${side}[data-offset="${offset}"]`).backgroundColor
  expect([0, 1, 2, 3].map((offset) => background(offset) === system('Highlight'))).toEqual([true, true, false, false])
  expect([0, 1, 2, 3].map((offset) => edge(side, offset))).toEqual([[], ['solid', '2px', system('HighlightText')], ['solid', '2px', system('CanvasText')], []])
})

it.each(['td', 'span'] as const)('tells marked, chosen and both apart on both grounds and on paper (%s)', async (side) => {
  await show(300, signature)
  const looks = (): string[] =>
    [0, 1, 2, 3].map((offset) => {
      const { backgroundColor, color } = styleOf(`${side}[data-offset="${offset}"]`)
      const [, , line] = edge(side, offset)
      // The line has the colour of the number, so it shows wherever that does.
      if (line !== undefined) expect(line).toBe(color)
      return `${backgroundColor} ${line}`
    })
  for (const ground of ['light', 'dark']) {
    document.documentElement.dataset.ground = ground
    expect(new Set(looks()).size).toBe(4)
  }
  await emulate('print', false)
  expect(new Set(looks()).size).toBe(4)
  await expect.element(page.getByText('File signature, offset 0x00000001 to 0x00000002')).toBeVisible()
})

it('prints black on white from the dark ground, with choice and range', async () => {
  document.documentElement.dataset.ground = 'dark'
  await show()
  await emulate('print', false)
  expect([byte(0).backgroundColor, byte(0).color, byte(0).printColorAdjust]).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'exact'])
  expect(byte(2).color).toBe('rgb(0, 0, 0)')
  await expect.element(page.getByText('300 bytes, bytes 0 to 255 shown')).toBeVisible()
  await expect.element(page.getByText(/2 bytes chosen: 41 42/)).toBeVisible()
  // Paper has no other pages.
  expect(styleOf('[data-slot="hex-view-pages"]').display).toBe('none')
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
  // The sentence lies over nothing: a sheet has no bottom of a window.
  expect(styleOf('[data-slot="hex-view-said"]').position).toBe('static')
  // Two digits are 17px wide: the numbers do not run into each other.
  expect(Number.parseFloat(byte(20).width)).toBeGreaterThanOrEqual(20)
  await page.viewport(1280, 800)
})
