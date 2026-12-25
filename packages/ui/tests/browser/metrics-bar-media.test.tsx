/*
 * The scale and the list with the shipped CSS, where only a browser knows the answer: real widths of names, a
 * contrast theme (forced colours) and paper, both set in Chromium itself.
 */

import { type Landmark, MetricsBar, MetricsComparison } from 'minerva-ui-lib/minerva/metrics-bar'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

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

let shown: { unmount: () => void } | undefined
/** Renders one form in a box of this width, in place of the one before. */
async function show(node: ReactNode, width = 600): Promise<void> {
  shown?.unmount()
  await expect.element(page.getByRole('list')).not.toBeInTheDocument()
  shown = render(
    <I18nextProvider i18n={testI18n()}>
      <div style={{ width }}>{node}</div>
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('list')).toBeInTheDocument()
}
/** The parts in view. Layouts for other widths are hidden. */
const all = (name: string): Element[] => [...document.querySelectorAll(`[data-slot="${name}"]`)].filter((element) => element.getClientRects().length > 0)
const one = (name: string): Element => {
  const [found, ...more] = all(name)
  if (!found || more.length > 0) throw new Error(`There are ${more.length + (found ? 1 : 0)} ${name} in view.`)
  return found
}

const people: readonly Landmark[] = [
  { name: 'A village', shortName: 'Village', value: 1_000 },
  { name: 'A town', shortName: 'Town', value: 20_000 },
  { name: 'A big city', shortName: 'City', value: 1_000_000 },
  { name: 'The whole world', shortName: 'World', value: 8_000_000_000 },
]
const crowded: readonly Landmark[] = ['WWWW', 'Placeholder Bay', 'Mm', 'Illinois', 'Überlingen', '世界', 'Port Invented', 'Z'].map((name, index) => ({
  name,
  value: 40 + index * 3,
}))

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

describe('at any width', () => {
  it.each([240, 288, 320, 447, 448, 560, 671, 672, 900, 1023, 1024, 1400])('keeps names apart and at their marks, %ipx wide', async (width) => {
    for (const landmarks of [people, crowded]) {
      await show(<MetricsBar value={50} label="You" landmarks={landmarks} />, width)
      const drawing = one('metrics-bar-drawing')
      const edge = drawing.getBoundingClientRect()
      const inside = (name: string): DOMRect[] =>
        [...drawing.querySelectorAll(`[data-slot="${name}"]`)].filter((part) => part.getClientRects().length > 0).map((part) => part.getBoundingClientRect())
      const names = inside('metrics-bar-name')
      const marks = inside('metrics-bar-landmark')
      expect(names.length).toBeGreaterThan(1)
      for (const [index, box] of names.entries()) {
        expect(box.left).toBeGreaterThanOrEqual(edge.left - 1)
        expect(box.right).toBeLessThanOrEqual(edge.right + 1)
        expect(marks.some((mark) => mark.right >= box.left - 1 && mark.left <= box.right + 1)).toBe(true)
        for (const other of names.slice(index + 1)) {
          expect(box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top).toBe(true)
        }
      }
      const [label] = inside('metrics-bar-label')
      const [line] = inside('metrics-bar-value')
      expect(label?.left).toBeGreaterThanOrEqual(edge.left - 1)
      expect(label?.right).toBeLessThanOrEqual(edge.right + 1)
      expect(line?.left).toBeGreaterThanOrEqual((label?.left ?? 0) - 2)
      expect(line?.right).toBeLessThanOrEqual((label?.right ?? 0) + 2)
    }
  })

  it('never cuts the figure of the value', async () => {
    for (const value of [0, 1, 4_000_000_000, 8_000_000_000]) {
      await show(<MetricsBar value={value} label="An organisation with a long name" landmarks={people} />, 288)
      const label = one('metrics-bar-label')
      const figure = label.lastElementChild as Element
      expect(figure.textContent).toBe(value.toLocaleString('en'))
      expect(figure.scrollWidth).toBeLessThanOrEqual(figure.clientWidth)
      expect(figure.getBoundingClientRect().right).toBeLessThanOrEqual(label.getBoundingClientRect().right)
    }
  })
})

it('shows only the list where it is narrow, and the scale from 448px on', async () => {
  await show(<MetricsComparison value={84_000} label="You" landmarks={people} scale="log" />, 447)
  expect(all('metrics-bar-drawing')).toHaveLength(0)
  expect(all('metrics-list-row')).toHaveLength(5)
  await show(<MetricsComparison value={84_000} label="You" landmarks={people} scale="log" />, 448)
  expect(all('metrics-bar-drawing')).toHaveLength(1)
})

describe('in a contrast theme', () => {
  it.each(['paper', 'night'])('keeps the line, its filled part and the row of the value apart, on %s', async (ground) => {
    document.documentElement.dataset.ground = ground
    await emulate('', true)
    await show(<MetricsComparison value={84_000} label="You" landmarks={people} scale="log" />)
    const ink = color('CanvasText')
    expect(getComputedStyle(one('metrics-bar-fill')).fill).toBe(ink)
    const track = getComputedStyle(one('metrics-bar-track'))
    expect([track.backgroundColor, track.borderTopWidth, track.borderTopColor]).toEqual([color('Canvas'), '1px', ink])
    expect(all('metrics-bar-step')).toHaveLength(9)
    for (const step of all('metrics-bar-step')) expect(getComputedStyle(step).stroke).toBe(color('Canvas'))
    for (const mark of [one('metrics-bar-value'), ...all('metrics-bar-landmark')]) expect(getComputedStyle(mark).stroke).toBe(ink)
    const own = getComputedStyle(document.querySelector('[data-own]') as Element)
    expect([own.outlineStyle, own.outlineWidth, own.outlineColor, own.color]).toEqual(['solid', '2px', ink, ink])
    expect(getComputedStyle(all('metrics-list-row')[0] as Element).outlineStyle).toBe('none')
    expect(getComputedStyle(one('metrics-bar-label')).outlineStyle).toBe('solid')
    expect(getComputedStyle(one('metrics-bar-label')).color).toBe(ink)
  })
})

describe('on paper', () => {
  it('prints the scale and the list from the dark mode, black on white', async () => {
    document.documentElement.dataset.ground = 'night'
    await show(<MetricsComparison value={84_000} label="You" landmarks={people} scale="log" />, 605)
    expect(getComputedStyle(one('metrics-bar-fill')).fill).toBe('rgb(255, 255, 255)')
    await emulate('print', false)
    expect(getComputedStyle(one('metrics-bar-fill')).fill).toBe('rgb(0, 0, 0)')
    expect(getComputedStyle(all('metrics-bar-step')[0] as Element).stroke).toBe('rgb(255, 255, 255)')
    expect(all('metrics-bar-name')).toHaveLength(4)
    const own = getComputedStyle(document.querySelector('[data-own]') as Element)
    expect([own.backgroundColor, own.color, own.printColorAdjust]).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'exact'])
    expect(own.breakInside).toBe('avoid')
    expect(getComputedStyle(one('metrics-comparison-scale')).breakInside).toBe('avoid')
  })
})
