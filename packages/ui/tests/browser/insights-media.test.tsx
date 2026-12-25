/*
 * Insights in a contrast theme and on paper, with the shipped CSS. Both are set in Chromium itself.
 */

import { Insight, Insights } from 'minerva-ui-lib/minerva/insights'
import { afterEach, describe, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media: string; features: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

/** The colour the browser gives a system colour right now. */
function color(value: string): string {
  const probe = document.createElement('i')
  probe.style.color = value
  document.body.append(probe)
  const found = getComputedStyle(probe).color
  probe.remove()
  return found
}

const names = ['Reported emails', 'Attacks found', 'Waiting', 'Answered']

/** Renders cards in a box of this width, and gives them. */
async function show(count: number, width: number): Promise<HTMLElement[]> {
  render(
    <div style={{ width }}>
      <Insights data-testid="insights">
        {names.slice(0, count).map((name) => (
          <Insight key={name} title={name} description="By all teams" value="912" trend={[58, 61, 101]} trendLabel="Rising since March" />
        ))}
      </Insights>
    </div>,
  )
  await expect.element(page.getByTestId('insights')).toBeInTheDocument()
  return [...page.getByTestId('insights').element().querySelectorAll<HTMLElement>('[data-slot="stat-card"]')]
}

const part = (card: HTMLElement | undefined, selector: string): CSSStyleDeclaration => getComputedStyle(card?.querySelector(selector) as Element)

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

it('keeps the edge of the card, its line and the trend in a contrast theme', async () => {
  await emulate('', true)
  const [card] = await show(2, 700)
  const edge = getComputedStyle(card as HTMLElement)
  const text = color('CanvasText')
  expect(Number.parseFloat(edge.borderTopWidth) + Number.parseFloat(edge.outlineWidth)).toBeGreaterThan(0)
  expect(part(card, '[data-slot="stat-card-content"]').borderTopColor).toBe(text)
  expect(part(card, '[data-slot="sparkline"] line').stroke).toBe(text)
  expect(part(card, '[data-slot="sparkline-end"] rect').fill).toBe(text)
})

describe('on paper', () => {
  // A4 is 794px wide. With margins of 2.5cm, 605px are left.
  it.each([
    [2, 1],
    [3, 1],
    [4, 2],
  ])('prints %i cards in %i rows, and cuts none in two', async (count, rows) => {
    await emulate('print', false)
    const cards = await show(count, 605)
    expect(cards).toHaveLength(count)
    expect(new Set(cards.map((card) => Math.round(card.getBoundingClientRect().top))).size).toBe(rows)
    expect(new Set(cards.map((card) => Math.round(card.getBoundingClientRect().height))).size).toBe(1)
    for (const card of cards) {
      expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
      expect(getComputedStyle(card).breakInside).toBe('avoid')
    }
  })

  it('prints a black figure and a black line from the dark mode', async () => {
    document.documentElement.dataset.ground = 'night'
    await emulate('print', false)
    const [card] = await show(1, 605)
    const black = color('#000000')
    expect(part(card, '[data-slot="stat-card-value"]').color).toBe(black)
    expect(part(card, '[data-slot="sparkline"] line').stroke).toBe(black)
  })
})
