/* The marks of HexView in a real page: across rows and pages, with a choice, at each width, and what they leave alone. */

import { type ByteSource, HexView, type HexViewRange } from 'minerva-ui-lib/security'
import { type ReactNode, StrictMode, useState } from 'react'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

const bytes = Uint8Array.from({ length: 600 }, (_, index) => 0x41 + (index % 20))
/** Over the edge of a row at 16 and at 8 bytes, and over the edge of a page. */
const row: HexViewRange = { offset: 14, length: 4, label: 'Over a row' }
const over: HexViewRange = { offset: 250, length: 10, label: 'Over a page' }

const tree = (node: ReactNode): ReactNode => <I18nextProvider i18n={testI18n()}>{node}</I18nextProvider>
type Ranges = readonly HexViewRange[]
function Changing({
  initial,
  onReady,
  children,
}: {
  initial: Ranges
  onReady: (change: (ranges: Ranges) => void) => void
  children: (ranges: Ranges) => ReactNode
}): ReactNode {
  const [ranges, setRanges] = useState(initial)
  onReady(setRanges)
  return children(ranges)
}
/** Renders with ranges that can change, and gives back what changes them. */
function showChanging(initial: Ranges, children: (ranges: Ranges) => ReactNode, around = tree): (ranges: Ranges) => void {
  let change: (ranges: Ranges) => void = () => undefined
  const onReady = (set: (ranges: Ranges) => void): void => {
    change = set
  }
  render(
    around(
      <Changing initial={initial} onReady={onReady}>
        {children}
      </Changing>,
    ),
  )
  return (ranges) => change(ranges)
}
const cell = (offset: number): HTMLElement => document.querySelector(`td[data-offset="${offset}"]`) as HTMLElement
const marked = (side: 'td' | 'span'): number[] =>
  [...document.querySelectorAll<HTMLElement>(`${side}[data-offset][data-marked]`)].map((byte) => Number(byte.dataset.offset))
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, index) => from + index)
const list = (): string[] => [...document.querySelectorAll('[data-slot="hex-view-marks"] li')].map((item) => item.textContent ?? '')
const chosen = (): number[] => [...document.querySelectorAll<HTMLElement>('td[aria-selected=true]')].map((byte) => Number(byte.dataset.offset))
const ready = () => expect.element(page.getByRole('grid')).toBeInTheDocument()
const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const warnings = () => {
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  onTestFinished(() => spy.mockRestore())
  return spy
}

beforeEach(async () => {
  await page.viewport(1280, 800)
})

describe('across rows and pages', () => {
  const source: ByteSource = { size: bytes.length, read: async (offset, length) => bytes.slice(offset, offset + length) }
  it.each([
    ['bytes', 1280, 16],
    ['bytes', 320, 8],
    ['source', 1280, 16],
    ['source', 320, 8],
  ] as const)('marks both sides with %s at %dpx', async (given, width, perRow) => {
    await page.viewport(width, 800)
    const file = given === 'bytes' ? { bytes } : { source }
    render(tree(<HexView fileName="invoice.pdf" markedRanges={[row, over]} {...file} />))
    await expect.poll(() => cell(0)?.textContent).toBe('41')
    await expect.poll(() => document.querySelectorAll('[role="row"]')).toHaveLength(256 / perRow)
    for (const side of ['td', 'span'] as const) expect(marked(side)).toEqual([...range(14, 17), ...range(250, 255)])
    expect(list()).toEqual(['Over a row, offset 0x0000000E to 0x00000011', 'Over a page, offset 0x000000FA to 0x00000103'])
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)

    await userEvent.click(page.getByRole('button', { name: 'Go to next page' }))
    await expect.poll(() => cell(256)?.textContent).toBe('51')
    for (const side of ['td', 'span'] as const) expect(marked(side)).toEqual(range(256, 259))
    expect(list()).toEqual(['Over a page, offset 0x000000FA to 0x00000103'])
    await expect.element(page.getByRole('gridcell', { name: '54, character T, offset 0x00000103, Over a page' })).toBeInTheDocument()
  })

  it('has no marks and no list in place of a page that failed', async () => {
    const broken: ByteSource = { size: 600, read: () => Promise.reject(new Error('No connection')) }
    render(tree(<HexView fileName="invoice.pdf" markedRanges={[row]} source={broken} />))
    await expect.element(page.getByRole('button', { name: 'Try again' })).toBeVisible()
    expect([list(), marked('td')]).toEqual([[], []])
  })
})

describe('what marks leave alone', () => {
  it('keeps page, scroll position, focus and choice when the ranges change', async () => {
    const change = showChanging([row], (ranges) => <HexView fileName="invoice.pdf" bytes={bytes} markedRanges={ranges} />)
    await ready()
    await userEvent.click(cell(15))
    const scrolled = document.documentElement.scrollTop
    change([
      { offset: 300, length: 4, label: 'On the next page' },
      { offset: 15, length: 2, label: 'Here' },
    ])
    await expect.poll(() => marked('td')).toEqual([15, 16])
    expect([chosen(), document.activeElement, document.documentElement.scrollTop]).toEqual([[15], cell(15), scrolled])
    await expect.element(page.getByText('600 bytes, bytes 0 to 255 shown')).toBeVisible()
    change([])
    await expect.poll(() => marked('td')).toEqual([])
    expect([chosen(), document.activeElement]).toEqual([[15], cell(15)])
  })

  it('opens the first page, whatever is marked', async () => {
    render(tree(<HexView fileName="invoice.pdf" bytes={bytes} markedRanges={[{ offset: 500, length: 4, label: 'Far' }]} />))
    await expect.element(page.getByText('600 bytes, bytes 0 to 255 shown')).toBeVisible()
    expect([chosen(), list(), document.activeElement]).toEqual([[], [], document.body])
  })

  it('copies numbers only', async () => {
    const copied: (string | undefined)[] = []
    const listen = (event: ClipboardEvent): void => {
      copied.push(event.clipboardData?.getData('text/plain'))
    }
    window.addEventListener('copy', listen)
    onTestFinished(() => window.removeEventListener('copy', listen))
    render(tree(<HexView fileName="invoice.pdf" bytes={bytes} markedRanges={[row]} />))
    await ready()
    await userEvent.click(cell(14))
    await userEvent.keyboard(navigator.platform.startsWith('Mac') ? '{Meta>}c{/Meta}' : '{Control>}c{/Control}')
    await expect.poll(() => copied).toEqual(['4F'])
  })

  it('draws no row again for a new list with the same ranges, and only the marked ones for another label', async () => {
    const i18n = testI18n()
    const words = vi.spyOn(i18n, 't')
    /** Each byte of a row asks for the words of its place when the row is drawn. */
    const drawn = (): number => words.mock.calls.filter(([key]) => key === 'security.hex.at').length
    const change = showChanging(
      [row],
      (ranges) => <HexView fileName="invoice.pdf" bytes={bytes} markedRanges={ranges} />,
      (node) => <I18nextProvider i18n={i18n}>{node}</I18nextProvider>,
    )
    await expect.poll(() => marked('td')).toEqual(range(14, 17))
    expect(drawn()).toBeGreaterThan(0)
    words.mockClear()
    change([{ ...row }])
    await frames()
    expect(drawn()).toBe(0)
    change([{ ...row, label: 'Another word' }])
    await expect.poll(list).toEqual(['Another word, offset 0x0000000E to 0x00000011'])
    expect(drawn()).toBe(2 * 16)
  })
})

describe('ranges that cannot be right', () => {
  const good: HexViewRange = { offset: 0, length: 2, label: 'Good' }

  it('mark nothing, break nothing, and are named once in the console', async () => {
    const warn = warnings()
    const wrong = [
      { offset: -1, length: 5, label: 'Before' },
      { offset: 3, length: 0, label: 'Empty' },
      { offset: 1.5, length: 1, label: 'Half' },
      { offset: 600, length: 1, label: 'After' },
    ]
    const change = showChanging([...wrong, good], (ranges) => (
      <StrictMode>
        <HexView fileName="invoice.pdf" bytes={bytes} markedRanges={ranges} />
      </StrictMode>
    ))
    await expect.poll(() => marked('td')).toEqual([0, 1])
    expect(list()).toEqual(['Good, offset 0x00000000 to 0x00000001'])
    change([...wrong.map((one) => ({ ...one })), good])
    await userEvent.click(page.getByRole('button', { name: 'Go to next page' }))
    await frames()
    expect(warn.mock.calls).toEqual([
      [
        'HexView: nothing is marked at offset -1 (length 5), 3 (length 0), 1.5 (length 1), 600 (length 1), because the file has no such bytes (docs/components/hex-view.md).',
      ],
    ])
  })

  it('may lie after the end of a file as long as nobody knows where that is', async () => {
    const warn = warnings()
    const unknown: ByteSource = { read: async (offset, length) => bytes.slice(offset, Math.min(offset + length, 300)) }
    render(
      tree(
        <HexView
          fileName="scan.log"
          source={unknown}
          markedRanges={[
            { offset: 290, length: 100, label: 'Partly' },
            { offset: 400, length: 1, label: 'Outside' },
          ]}
        />,
      ),
    )
    await expect.poll(() => cell(0)?.textContent).toBe('41')
    expect(warn).not.toHaveBeenCalled()
    await userEvent.click(page.getByRole('button', { name: 'Go to next page' }))
    await expect.poll(() => marked('td')).toEqual(range(290, 299))
    expect(list()).toEqual(['Partly, offset 0x00000122 to 0x0000012B'])
    await expect.poll(() => warn.mock.calls.map(([text]) => String(text))).toEqual([expect.stringContaining('at offset 400 (length 1),')])
  })
})
