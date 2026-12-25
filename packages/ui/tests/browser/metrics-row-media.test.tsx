/*
 * MetricsRow in a contrast theme and on paper, with the shipped CSS. Both are set in Chromium itself.
 */

import { Metric, MetricDescription, MetricLabel, MetricsRow, MetricValue } from 'minerva-ui-lib/minerva/metrics-row'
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

const names = ['Mitarbeitende mit Meldung', 'Durchschnittsbearbeitungszeit', 'Phishingverdachtsmeldungen', 'Sicherheitsunterweisungen']

/** Renders the row in a box of this width, and gives its list and its figures. */
async function show(count: number, width: number): Promise<{ row: HTMLElement; items: HTMLElement[] }> {
  render(
    <div style={{ width }}>
      <MetricsRow data-testid="row">
        {names.slice(0, count).map((name) => (
          <Metric key={name}>
            <MetricLabel>{name}</MetricLabel>
            <MetricValue>3,8 Stunden</MetricValue>
            <MetricDescription>9,5 im Januar</MetricDescription>
          </Metric>
        ))}
      </MetricsRow>
    </div>,
  )
  await expect.element(page.getByTestId('row')).toBeInTheDocument()
  const row = page.getByTestId('row').element() as HTMLElement
  return { row, items: [...row.children] as HTMLElement[] }
}

const tops = (items: HTMLElement[]): number => new Set(items.map((item) => Math.round(item.getBoundingClientRect().top))).size
const lines = (element: Element): string => {
  const { borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth } = getComputedStyle(element)
  return [borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth].map((width) => Number.parseFloat(width)).join(' ')
}

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

describe('in a contrast theme', () => {
  it('keeps the two rules and the upright lines, in the text colour of the theme', async () => {
    await emulate('', true)
    const { row, items } = await show(3, 700)
    expect(lines(row)).toBe('1 0 1 0')
    expect(items.map(lines)).toEqual(['0 0 0 0', '0 0 0 1', '0 0 0 1'])
    expect(getComputedStyle(row).borderTopColor).toBe(color('CanvasText'))
    expect(getComputedStyle(items[1] as HTMLElement).borderLeftColor).toBe(color('CanvasText'))
  })

  it('keeps a line between figures that stand under each other', async () => {
    await emulate('', true)
    const { items } = await show(3, 288)
    expect(tops(items)).toBe(3)
    expect(items.map(lines)).toEqual(['0 0 0 0', '1 0 0 0', '1 0 0 0'])
  })
})

describe('on paper', () => {
  // A4 is 794px wide. With margins of 2.5cm, 605px are left; a page with padding of its own has less.
  it.each([
    [2, 605],
    [3, 605],
    [4, 605],
    [4, 525],
  ])('prints %i figures on one line, %ipx wide', async (count, width) => {
    await emulate('print', false)
    const { row, items } = await show(count, width)
    expect(items).toHaveLength(count)
    expect(tops(items)).toBe(1)
    expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
    for (const part of row.querySelectorAll('dt, dd')) expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth)
    expect(getComputedStyle(row).breakInside).toBe('avoid')
  })

  it('prints black lines and figures from the dark mode', async () => {
    document.documentElement.dataset.ground = 'night'
    await emulate('print', false)
    const { row } = await show(3, 700)
    expect(getComputedStyle(row).borderTopColor).toBe(color('#000000'))
    expect(getComputedStyle(row.querySelector('dd') as HTMLElement).color).toBe(color('#000000'))
  })
})
