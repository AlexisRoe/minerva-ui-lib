/* A label with a colour in a contrast theme and on paper, with the shipped stylesheet (ADR 0046, ADR 0060). */

import { Badge } from 'minerva-ui-lib/components/badge'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { colors, semantic } from '../../src/lib/tokens.ts'
import './media.css'
import { render } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

const badge = (): HTMLElement => page.getByText('Urgent').element() as HTMLElement
const square = (): HTMLElement => badge().querySelector('[data-slot=badge-color]') as HTMLElement

/** A token as the browser writes its colour. */
function rgb(ground: 'light' | 'dark'): string {
  const name = semantic.find((token) => token.name === 'label-red')?.[ground]
  const [r, g, b] = (colors.find((color) => color.name === name)?.value.match(/[0-9A-F]{2}/g) ?? []).map((part) => Number.parseInt(part, 16))
  return `rgb(${r}, ${g}, ${b})`
}

beforeEach(async () => {
  render(<Badge color="red">Urgent</Badge>)
  await expect.element(page.getByText('Urgent')).toBeVisible()
})
afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

it('shows the word inside an edge in a contrast theme, and leaves the square out', async () => {
  await emulate('', true)
  expect(getComputedStyle(badge()).outlineStyle).toBe('solid')
  await expect.element(page.getByText('Urgent')).toBeVisible()
  expect(getComputedStyle(square()).display).toBe('none')
})

it('prints the word in black and the square in the colour of the light mode, also from the dark one', async () => {
  document.documentElement.dataset.ground = 'dark'
  expect(getComputedStyle(square()).backgroundColor).toBe(rgb('dark'))
  await emulate('print', false)
  expect(getComputedStyle(badge()).color).toBe('rgb(0, 0, 0)')
  expect(getComputedStyle(square()).backgroundColor).toBe(rgb('light'))
  expect(getComputedStyle(square()).printColorAdjust).toBe('exact')
})

it('is read as the word alone', () => {
  expect(badge().textContent).toBe('Urgent')
  expect(square().getAttribute('aria-hidden')).toBe('true')
})
