/*
 * Charts where the browser decides: with a real keyboard and mouse, in a contrast theme (forced colours), and
 * on paper. Stories cannot do this: they send made-up keys, which move no native slider.
 */

import { Bar, BarChart, type ChartDatasets, ChartFigure, LineChart } from 'minerva-ui-lib/components/chart'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

const render = async (node: ReactNode): Promise<void> => {
  renderNode(
    <I18nextProvider i18n={testI18n()}>
      <ChartFigure title="Reports" subtitle="Per quarter">
        {node}
      </ChartFigure>
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('figure')).toBeInTheDocument()
}
const all = (selector: string): Element[] => [...document.querySelectorAll(selector)]
const one = (selector: string): Element => {
  const [found] = all(selector)
  if (!found) throw new Error(`There is no ${selector}.`)
  return found
}

/** The colour the browser gives a system colour or a token right now. */
function color(value: string): string {
  const probe = document.createElement('i')
  probe.style.color = value
  document.body.append(probe)
  const found = getComputedStyle(probe).color
  probe.remove()
  return found
}

const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
const six: ChartDatasets = [
  { name: 'A', values: [1, 2, 3, 4] },
  { name: 'B', values: [2, 3, 4, 5] },
  { name: 'C', values: [3, 4, 5, 6] },
  { name: 'D', values: [4, 5, 6, 7] },
  { name: 'E', values: [5, 6, 7, 8] },
  { name: 'F', values: [6, 7, 8, 9] },
]

/** What tells a mark from the others when all colours are the same: its shape, and whether it is filled. */
const drawnAs = (mark: Element): string => {
  const path = mark.querySelector('path') as SVGPathElement
  return `${path.getAttribute('d')} ${getComputedStyle(path).fill}`
}

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

describe('with a keyboard and a mouse', () => {
  it('reaches every value and reads it as a sentence', async () => {
    await render(<LineChart points={quarters} pointName="Quarter" datasets={[{ name: 'Reports', values: [5, null, 7, 8] }]} />)
    const slider = page.getByRole('slider', { name: 'Reports' })
    await userEvent.tab()
    await expect.element(slider).toHaveFocus()
    const read: (string | null)[] = [slider.element().getAttribute('aria-valuetext')]
    for (const key of ['{ArrowLeft}', '{ArrowLeft}', '{ArrowLeft}', '{ArrowLeft}', '{End}', '{Home}', '{ArrowRight}']) {
      await userEvent.keyboard(key)
      read.push(slider.element().getAttribute('aria-valuetext'))
    }
    expect(read).toEqual(['Q4: 8.', 'Q3: 7.', 'Q2: no value.', 'Q1: 5.', 'Q1: 5.', 'Q4: 8.', 'Q1: 5.', 'Q2: no value.'])
    expect(one('[data-slot=chart-sentence]').textContent).toBe('Q2: no value.')
  })

  it('shows where the focus is', async () => {
    await render(<LineChart points={quarters} pointName="Quarter" datasets={six} />)
    await userEvent.tab()
    const { outlineStyle, outlineWidth } = getComputedStyle(document.activeElement?.parentElement as Element)
    expect([outlineStyle, outlineWidth]).toEqual(['solid', '2px'])
  })

  it('lands on the point below the mouse, and the arrow keys go on from there', async () => {
    await render(<BarChart points={quarters} pointName="Quarter" datasets={[{ name: 'Reports', values: [5, 6, 7, 8] }]} />)
    const slider = page.getByRole('slider')
    const { width } = slider.element().getBoundingClientRect()
    for (const [share, sentence] of [
      [0.02, 'Q1: 5.'],
      [0.24, 'Q1: 5.'],
      [0.26, 'Q2: 6.'],
      [0.98, 'Q4: 8.'],
      [0.74, 'Q3: 7.'],
    ] as const) {
      await slider.click({ position: { x: width * share, y: 40 } })
      await expect.element(slider).toHaveAttribute('aria-valuetext', sentence)
    }
    await userEvent.keyboard('{ArrowLeft}')
    await expect.element(slider).toHaveAttribute('aria-valuetext', 'Q2: 6.')
  })
})

describe('in a contrast theme', () => {
  it.each([
    ['lines', LineChart],
    ['bars', BarChart],
  ])('tells six datasets apart by mark and name, in %s', async (_name, Chart) => {
    await emulate('', true)
    await render(<Chart points={quarters} pointName="Quarter" datasets={six} />)
    const key = all('[data-slot=chart-key] li')
    expect(key.map(({ textContent }) => textContent)).toEqual(['A', 'B', 'C', 'D', 'E', 'F'])
    const marks = key.map((entry) => drawnAs(entry.querySelector('[data-slot=chart-mark]') as Element))
    expect(new Set(marks).size).toBe(6)
    // The drawing has the marks of the key.
    const drawing = all(`${Chart === LineChart ? '[data-slot=chart-line]' : 'g'} [data-slot=chart-mark]`)
    expect(new Set(drawing.map(drawnAs))).toEqual(new Set(marks))
  })

  it.each(['light', 'dark'])('uses only colours of the theme, on %s', async (ground) => {
    document.documentElement.dataset.ground = ground
    await emulate('', true)
    await render(
      <>
        <LineChart points={quarters} pointName="Quarter" datasets={six} goal={5} />
        <BarChart points={quarters} pointName="Quarter" datasets={six} />
        <Bar value={40} mark={50} />
      </>,
    )
    const theme = ['CanvasText', 'Canvas', 'GrayText'].map(color)
    const drawn = all('[data-slot=chart-figure] svg :is(line, path, rect, text)').filter((element) => element.closest('[data-slot=collapsible]') === null)
    expect(drawn.length).toBeGreaterThan(50)
    for (const element of drawn) {
      const { fill, stroke } = getComputedStyle(element)
      if (element.tagName === 'line') expect(theme, element.outerHTML).toContain(stroke)
      else expect(theme, element.outerHTML).toContain(fill)
    }
    expect(getComputedStyle(one('[data-slot=chart-goal]')).stroke).toBe(color('CanvasText'))
  })
})

describe('on paper', () => {
  it('prints a dark chart in the colours of the light mode, with a key and without the control', async () => {
    document.documentElement.dataset.ground = 'dark'
    await render(
      <LineChart
        points={quarters}
        pointName="Quarter"
        datasets={[
          { name: 'This year', values: [5, 6, 7, 8] },
          { name: 'Last year', values: [1, 2, 3, 4], earlier: true },
        ]}
      />,
    )
    const line = one('[data-look=first] line')
    expect(getComputedStyle(line).stroke).toBe('rgb(255, 255, 255)')
    expect(getComputedStyle(one('[data-slot=chart-key]')).display).toBe('none')
    await emulate('print', false)
    expect(getComputedStyle(line).stroke).toBe('rgb(0, 0, 0)')
    // Names at the lines may be cut, and paper has no sentence that gives them in full.
    expect(getComputedStyle(one('[data-slot=chart-key]')).display).toBe('flex')
    for (const part of ['slider', 'sentence', 'reading-line']) expect(getComputedStyle(one(`[data-slot=chart-${part}]`)).display, part).toBe('none')
    expect(getComputedStyle(one('[data-slot=chart-figure]')).breakInside).toBe('avoid')
  })

  it.each([
    ['closed: neither the button nor its room', false],
    ['open: the table, without the button', true],
  ])('prints the numbers as they are, %s', async (_name, numbersOpen) => {
    await render(<LineChart points={quarters} pointName="Quarter" numbersOpen={numbersOpen} datasets={[{ name: 'Reports', values: [5, 6, 7, 8] }]} />)
    const button = page.getByRole('button', { name: 'Show the numbers' }).element()
    const box = one('[data-slot=collapsible]')
    expect(button.getBoundingClientRect().height).toBeGreaterThan(0)
    await emulate('print', false)
    expect(getComputedStyle(button).display).toBe('none')
    expect(getComputedStyle(box).display).toBe(numbersOpen ? 'block' : 'none')
    if (numbersOpen) expect(one('[data-slot=collapsible] table').getBoundingClientRect().height).toBeGreaterThan(0)
  })

  it('tells six datasets apart without colours', async () => {
    await render(<LineChart points={quarters} pointName="Quarter" datasets={six} />)
    await emulate('print', false)
    expect(getComputedStyle(one('[data-slot=chart-key]')).display).toBe('flex')
    const shapes = all('[data-slot=chart-key] [data-slot=chart-mark]').map((mark) => {
      const path = mark.querySelector('path') as SVGPathElement
      return `${path.getAttribute('d')} ${getComputedStyle(path).stroke}`
    })
    expect(new Set(shapes).size).toBe(6)
  })
})
