/*
 * The parts of HexView that need real keys, a real mouse, a real copy and a real width.
 * Runs in Chromium. `apps/consumer` copies with real keys in Firefox and WebKit too.
 */

import { HexView, type HexViewProps } from 'minerva-ui-lib/security'
import { type ReactElement, StrictMode, useState } from 'react'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, onTestFinished } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

const MOD = navigator.platform.startsWith('Mac') ? 'Meta' : 'Control'
/** 40 bytes: two rows of 16 and one of 8. It starts like a Windows program. */
const file = Uint8Array.from({ length: 40 }, (_, index) => [0x4d, 0x5a, 0x90, 0x00][index] ?? 0x40 + index)
const mark = { offset: 18, length: 3, label: 'A strange place' }

function show(props: Partial<HexViewProps> = {}): void {
  render(
    <StrictMode>
      <I18nextProvider i18n={testI18n()}>
        <button type="button">Before</button>
        <HexView fileName="invoice.pdf" bytes={file} {...props} />
        {/* Safari leaves buttons out of the Tab order, unless people change a setting. */}
        <input aria-label="After" />
      </I18nextProvider>
    </StrictMode>,
  )
}
const grid = () => page.getByRole('grid')
const cell = (offset: number): HTMLElement => {
  const found = document.querySelector<HTMLElement>(`td[data-offset="${offset}"]`)
  if (!found) throw new Error(`Byte ${offset} is not in the page.`)
  return found
}
const character = (offset: number): HTMLElement => document.querySelector(`span[data-offset="${offset}"]`) as HTMLElement
const chosen = (): number[] => [...document.querySelectorAll<HTMLElement>('td[aria-selected=true]')].map((byte) => Number(byte.dataset.offset))
const focused = (): number => Number((document.activeElement as HTMLElement | null)?.dataset.offset ?? Number.NaN)
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, index) => from + index)
const ready = async (): Promise<void> => {
  await expect.element(grid()).toBeInTheDocument()
}
/** Without the mouse, which would stay there and hover over what the next test file shows. */
const startBefore = (): void => (page.getByRole('button', { name: 'Before' }).element() as HTMLElement).focus()
const enter = async (): Promise<void> => {
  await ready()
  startBefore()
  await userEvent.tab()
}
/** Presses keys one after the other, such as `Shift+ArrowRight`. */
const press = async (...keys: string[]): Promise<void> => {
  for (const key of keys) {
    const held = key.split('+')
    const last = held.pop()
    await userEvent.keyboard(`${held.map((name) => `{${name}>}`).join('')}{${last}}${held.map((name) => `{/${name}}`).join('')}`)
  }
}
const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

/** What the next copies put on the clipboard. `undefined` where the browser copies by itself. */
function copies(): (string | undefined)[] {
  const list: (string | undefined)[] = []
  const listen = (event: ClipboardEvent): void => {
    list.push(event.defaultPrevented ? event.clipboardData?.getData('text/plain') : undefined)
  }
  window.addEventListener('copy', listen)
  onTestFinished(() => window.removeEventListener('copy', listen))
  return list
}

beforeEach(async () => {
  await page.viewport(1280, 800)
})
afterEach(() => {
  document.getSelection()?.removeAllRanges()
})

describe('the keyboard', () => {
  it('makes one stop for Tab, at the byte people were at', async () => {
    show()
    await enter()
    expect(focused()).toBe(0)
    await press('ArrowDown', 'ArrowRight')
    expect(focused()).toBe(17)
    await userEvent.tab()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('After')
    await userEvent.tab({ shift: true })
    expect(focused()).toBe(17)
    expect(chosen()).toEqual([17])
    expect([...document.querySelectorAll<HTMLElement>('td[data-offset]')].filter((byte) => byte.tabIndex === 0)).toHaveLength(1)
  })

  it('goes by byte, row, start, end and page', async () => {
    show()
    await enter()
    const steps: [string, number][] = [
      ['ArrowRight', 1],
      ['End', 15],
      ['ArrowRight', 16],
      ['ArrowLeft', 15],
      ['Home', 0],
      ['PageDown', 32],
      ['ArrowRight ArrowUp', 17],
      ['Control+End', 39],
      ['PageUp', 7],
      ['Control+Home', 0],
      ['ArrowUp ArrowLeft', 0],
    ]
    for (const [keys, offset] of steps) {
      await press(...keys.split(' '))
      expect([keys, focused(), chosen()]).toEqual([keys, offset, [offset]])
    }
  })

  it('chooses more bytes with Shift, in both directions', async () => {
    show()
    await enter()
    await press('ArrowRight', 'Shift+ArrowRight', 'Shift+ArrowRight')
    expect(chosen()).toEqual([1, 2, 3])
    await press('Shift+ArrowLeft', 'Shift+ArrowLeft', 'Shift+ArrowLeft')
    expect(chosen()).toEqual([0, 1])
    await press('Shift+ArrowDown')
    expect(chosen()).toEqual(range(1, 16))
    await press('ArrowRight')
    expect(chosen()).toEqual([17])
  })

  it('leaves the shortcuts of the browser alone', async () => {
    show()
    await enter()
    const seen: boolean[] = []
    const listen = (event: KeyboardEvent): void => {
      seen.push(event.defaultPrevented)
      // The test itself must stay on this page.
      event.preventDefault()
    }
    window.addEventListener('keydown', listen)
    onTestFinished(() => window.removeEventListener('keydown', listen))
    cell(0).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true }))
    cell(0).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', metaKey: true, bubbles: true, cancelable: true }))
    expect(seen).toEqual([false, false])
    expect(focused()).toBe(0)
  })

  it('shows where people are, and brings it into view', async () => {
    show({ bytes: new Uint8Array(256) })
    await page.viewport(320, 400)
    await enter()
    await press('Control+End')
    const { top, bottom } = cell(255).getBoundingClientRect()
    expect(top).toBeGreaterThanOrEqual(0)
    expect(bottom).toBeLessThanOrEqual(400)
    expect(getComputedStyle(cell(255)).outlineStyle).toBe('solid')
  })
})

describe('the mouse', () => {
  it('chooses one byte, and more with Shift', async () => {
    show()
    await ready()
    await userEvent.click(cell(5))
    expect([chosen(), focused()]).toEqual([[5], 5])
    await userEvent.keyboard('{Shift>}')
    await userEvent.click(cell(18))
    await userEvent.keyboard('{/Shift}')
    expect(chosen()).toEqual(range(5, 18))
    await userEvent.click(cell(2))
    expect(chosen()).toEqual([2])
  })

  it('chooses by dragging, also backwards, and stops when the button is up', async () => {
    show()
    await ready()
    await userEvent.dragAndDrop(cell(20), cell(3))
    expect(chosen()).toEqual(range(3, 20))
    await userEvent.hover(cell(30))
    expect(chosen()).toEqual(range(3, 20))
    // Nothing of the page itself is selected.
    expect(document.getSelection()?.toString()).toBe('')
  })

  it('chooses on the side with the text as well, and marks both sides', async () => {
    show()
    await ready()
    await userEvent.click(character(1))
    expect([chosen(), focused()]).toEqual([[1], 1])
    const reversed = getComputedStyle(cell(1)).backgroundColor
    expect(getComputedStyle(character(1)).backgroundColor).toBe(reversed)
    expect(getComputedStyle(cell(2)).backgroundColor).not.toBe(reversed)
    expect(getComputedStyle(character(2)).backgroundColor).not.toBe(reversed)
  })

  it('chooses one byte with a finger, and leaves the movement to the page', async () => {
    show()
    await ready()
    const finger = { bubbles: true, cancelable: true, pointerType: 'touch', button: 0, buttons: 1 }
    const down = new PointerEvent('pointerdown', finger)
    cell(4).dispatchEvent(down)
    cell(9).dispatchEvent(new PointerEvent('pointerover', finger))
    expect(down.defaultPrevented).toBe(false)
    expect(chosen()).toEqual([])
    cell(4).click()
    await expect.poll(chosen).toEqual([4])
  })
})

describe('what is chosen', () => {
  it('stands in a sentence, with offset, number, values and text', async () => {
    show()
    await enter()
    await expect.element(page.getByText('Offset 0x00000000, 1 byte chosen: 4D, as text “M”.')).toBeVisible()
    await press('Shift+ArrowRight', 'Shift+ArrowRight')
    await expect.element(page.getByText('Offset 0x00000000, 3 bytes chosen: 4D 5A 90, as text “MZ·”.')).toBeVisible()
  })

  it('is announced only when there are several, because one byte is read by itself', async () => {
    show()
    await enter()
    expect(page.getByRole('status').element().textContent).toBe('')
    await press('Shift+ArrowRight')
    await expect.element(page.getByRole('status')).toHaveTextContent('2 bytes chosen')
    await press('ArrowRight')
    expect(page.getByRole('status').element().textContent).toBe('')
  })

  it('names 16 values at most, and still the whole number', async () => {
    show()
    await enter()
    await press('Shift+Control+End')
    await expect.element(page.getByText(/40 bytes chosen: 4D 5A 90 00( [\dA-F]{2}){12} …, as text “MZ.{14}…”/)).toBeVisible()
  })

  it('stays when the app gives the same bytes in a new array, and goes with another file', async () => {
    const { rerender } = renderTwice()
    await ready()
    await userEvent.click(cell(3))
    rerender(file.slice())
    await frames()
    expect([chosen(), focused()]).toEqual([[3], 3])
    rerender(new Uint8Array([1, 2]))
    await expect.poll(() => document.querySelectorAll('td[data-offset]').length).toBe(2)
    // The byte with the focus is gone, but people stay in the table, at its start.
    await expect.poll(() => [chosen(), focused()]).toEqual([[0], 0])
  })
})

function Changing({ onReady }: { onReady: (change: (bytes: Uint8Array) => void) => void }): ReactElement {
  const [bytes, setBytes] = useState<Uint8Array>(file)
  onReady(setBytes)
  return <HexView fileName="invoice.pdf" bytes={bytes} />
}

/** A view whose bytes can change. */
function renderTwice(): { rerender: (bytes: Uint8Array) => void } {
  let set: (bytes: Uint8Array) => void = () => undefined
  render(
    <I18nextProvider i18n={testI18n()}>
      <Changing
        onReady={(change) => {
          set = change
        }}
      />
    </I18nextProvider>,
  )
  return { rerender: (bytes) => set(bytes) }
}

describe('copying', () => {
  it('gives the numbers only', async () => {
    show()
    const list = copies()
    await enter()
    await press('Shift+ArrowRight', 'Shift+ArrowRight')
    await press(`${MOD}+c`)
    await expect.poll(() => list).toEqual(['4D 5A 90'])
    await expect.element(page.getByText('Copied.')).toBeVisible()
    await press('ArrowRight')
    await expect.element(page.getByText('Copied.')).not.toBeInTheDocument()
  })

  it('works where the browser sends the copy to the page and not to the byte, as Firefox does', async () => {
    show()
    const list = copies()
    await enter()
    const copy = (): boolean => document.body.dispatchEvent(new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() }))
    copy()
    // Outside the table a copy is none of its business, whatever is still chosen.
    await userEvent.tab()
    copy()
    expect(list).toEqual(['4D', undefined])
  })

  it('gives every chosen byte, also those the sentence leaves out', async () => {
    show()
    const list = copies()
    await enter()
    await press('Shift+Control+End', `${MOD}+c`)
    await expect.poll(() => list[0]?.split(' ')).toHaveLength(40)
    expect(list[0]).toMatch(/^4D 5A 90 00 44 .* 67$/)
  })

  it('takes them from the data and not from the page', async () => {
    show()
    const list = copies()
    await enter()
    cell(0).textContent = 'changed'
    await press(`${MOD}+c`)
    await expect.poll(() => list).toEqual(['4D'])
  })

  it('never copies something selected elsewhere while people are at a byte', async () => {
    show()
    const list = copies()
    await ready()
    document.getSelection()?.selectAllChildren(page.getByRole('heading').element())
    startBefore()
    await userEvent.tab()
    await press(`${MOD}+c`)
    await expect.poll(() => list).toEqual(['4D'])
  })

  it('has no address in a selection of the whole page', async () => {
    show({ bytes: new TextEncoder().encode('http://a.example') })
    await enter()
    await press('Shift+End')
    await expect.element(page.getByText(/16 bytes chosen: /)).toBeVisible()
    document.getSelection()?.selectAllChildren(document.body)
    expect(document.getSelection()?.toString()).not.toContain('http')
  })
})

describe('marks', () => {
  it('shows the bytes of a mark, and goes there', async () => {
    show({ markedRanges: [mark] })
    await ready()
    expect(getComputedStyle(cell(18)).backgroundColor).not.toBe(getComputedStyle(cell(17)).backgroundColor)
    expect(getComputedStyle(cell(18)).borderBottomWidth).toBe('2px')
    await userEvent.click(page.getByRole('button', { name: 'Show: A strange place' }))
    expect([chosen(), focused()]).toEqual([[18, 19, 20], 18])
    expect(cell(18).getAttribute('aria-label')).toBe('52, character R, offset 0x00000012, A strange place')
  })
})

describe('the width', () => {
  it.each([
    [1280, 16],
    [768, 16],
    [320, 8],
  ])('at %dpx has %d bytes in a row, and never scrolls sideways', async (width, perRow) => {
    await page.viewport(width, 800)
    show({ bytes: new Uint8Array(300) })
    await ready()
    await frames()
    const rows = [...grid().element().querySelectorAll('[role="row"]')]
    expect(rows).toHaveLength(256 / perRow)
    expect(rows[1]?.getAttribute('aria-rowindex')).toBe('2')
    expect(grid().element().getAttribute('aria-rowcount')).toBe(String(Math.ceil(300 / perRow)))
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
    for (const offset of [0, 7, 255]) {
      const box = cell(offset).getBoundingClientRect()
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24)
    }
  })

  it('keeps the place and the choice when the width changes', async () => {
    show()
    await enter()
    await press('ArrowDown', 'Shift+ArrowRight')
    await page.viewport(320, 800)
    await expect.poll(() => grid().element().querySelectorAll('[role="row"]').length).toBe(5)
    expect([chosen(), focused()]).toEqual([[16, 17], 17])
    await press('ArrowDown')
    expect(focused()).toBe(25)
  })
})
