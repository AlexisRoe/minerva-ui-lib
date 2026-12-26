/*
 * The parts of CodeEditorView that need a real page: only the lines in view exist, nothing jumps,
 * a copy has every line, and the search finds what the browser cannot.
 */

import { CodeEditorView, type CodeEditorViewProps } from 'minerva-ui-lib/security'
import { StrictMode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

const RLO = '\u202E'
/** The same in a copy. */
const SEEN_RLO = '[U+202E]'
const COUNT = 10_000
/** A technologist with a skin tone, and the flag of England: one character for a reader, 7 and 14 UTF-16 units. */
const TECHNOLOGIST = ['👩🏽', '💻'].join('\u200D')
const ENGLAND = `\u{1F3F4}${Array.from('gbeng', (letter) => String.fromCodePoint(0xe0000 + letter.charCodeAt(0))).join('')}\u{E007F}`
const ACUTE = '\u0301'
/** Picks the shape of a Chinese character in a name. After anything else it has a marker. */
const SELECTOR = '\u{E0100}'
/** Every seventh line is long enough to wrap, so the heights differ. */
const long = Array.from({ length: COUNT }, (_, index) => `entry ${index + 1}${index % 7 === 0 ? ' and more words'.repeat(12) : ''}`)

const show = (props: Partial<CodeEditorViewProps>): void => {
  render(
    <StrictMode>
      <I18nextProvider i18n={testI18n()}>
        <CodeEditorView {...({ title: 'Header', ...props } as CodeEditorViewProps)} />
      </I18nextProvider>
    </StrictMode>,
  )
}

const list = (): HTMLElement => page.getByRole('list').element() as HTMLElement
const box = (): HTMLElement => list().parentElement as HTMLElement
const row = (number: number): HTMLElement | null => list().querySelector<HTMLElement>(`[data-line="${number}"]`)
const textOf = (number: number): HTMLElement => row(number)?.querySelector('bdi') as HTMLElement
const frames = async (count = 3): Promise<void> => {
  for (let frame = 0; frame < count; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
}
const inView = (number: number): boolean => {
  const line = row(number)?.getBoundingClientRect()
  const frame = box().getBoundingClientRect()
  return line !== undefined && line.top >= frame.top - 1 && line.bottom <= frame.bottom + 1
}
/** The numbers in the page, from top to bottom. */
const numbers = (): number[] => [...list().children].map((line) => Number((line as HTMLElement).dataset.line))
/** Whether the box is filled with lines that follow each other, without a gap or an overlap. */
const isFilled = (): boolean => {
  const frame = box().getBoundingClientRect()
  let edge = frame.top + 1
  for (const line of list().children) {
    const { top, bottom } = line.getBoundingClientRect()
    if (bottom <= frame.top || top >= frame.bottom) continue
    if (Math.abs(top - edge) > 1.5 && top > edge) return false
    edge = bottom
  }
  return edge >= frame.bottom - 1.5
}

/** What Ctrl+C or Cmd+C would put on the clipboard. `null` leaves it to the browser. */
function copied(): string | null {
  const event = new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() })
  const from = document.getSelection()?.anchorNode
  ;(from instanceof Element ? from : (from?.parentElement ?? document.body)).dispatchEvent(event)
  return event.defaultPrevented ? (event.clipboardData?.getData('text/plain') ?? '') : null
}
function select(from: Node, start: number, to: Node, end: number): void {
  document.getSelection()?.setBaseAndExtent(from, start, to, end)
}

beforeEach(async () => {
  document.getSelection()?.removeAllRanges()
  await page.viewport(1280, 800)
})

describe('a long text', () => {
  it('has only the lines in view in the page, and fills the box wherever people scroll', async () => {
    show({ lines: long })
    await expect.element(page.getByRole('list')).toBeInTheDocument()
    await frames()
    for (const share of [0, 0.1, 0.5, 0.123, 0.9, 1]) {
      box().scrollTop = share * box().scrollHeight
      await frames()
      expect(numbers().length).toBeLessThan(150)
      expect(isFilled()).toBe(true)
    }
    expect(inView(COUNT)).toBe(true)
  })

  it('keeps the line people read in its place while heights become known', async () => {
    show({ lines: long })
    await frames()
    box().scrollTop = 100_000
    await frames()
    // Upwards, where nothing was measured yet.
    for (let step = 0; step < 40; step++) {
      const first = numbers().find(inView) as number
      const before = (row(first) as HTMLElement).getBoundingClientRect().top
      box().scrollTop -= 150
      await frames(2)
      const after = (row(first) as HTMLElement).getBoundingClientRect().top
      expect(Math.abs(after - before - 150)).toBeLessThanOrEqual(1.5)
    }
  })

  it('stays at the same line when the width changes', async () => {
    show({ lines: long, scrollToLine: 5000 })
    await frames()
    const first = numbers().find(inView) as number
    await page.viewport(320, 800)
    await frames(6)
    const { top } = (row(first) as HTMLElement).getBoundingClientRect()
    expect(Math.abs(top - box().getBoundingClientRect().top)).toBeLessThan(60)
    expect(isFilled()).toBe(true)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  })

  it('brings a line into view, and tells screen readers where it stands', async () => {
    show({ lines: long, scrollToLine: 7777 })
    await expect.poll(() => row(7777) !== null && inView(7777)).toBe(true)
    expect(row(7777)?.getAttribute('aria-posinset')).toBe('7777')
    expect(row(7777)?.getAttribute('aria-setsize')).toBe(String(COUNT))
  })

  it('scrolls with the keyboard', async () => {
    show({ lines: long })
    await frames()
    box().focus()
    await userEvent.keyboard('{End}')
    // Browsers glide there, WebKit for more than a second.
    await expect.poll(() => row(COUNT) !== null && inView(COUNT), { timeout: 5000 }).toBe(true)
  })

  it('shows again after it was hidden, such as in a closed tab', async () => {
    show({ lines: long })
    await frames()
    const view = page.getByRole('region', { name: 'Header' }).element() as HTMLElement
    view.style.display = 'none'
    await frames()
    view.style.display = ''
    await frames()
    expect(isFilled()).toBe(true)
  })
})

describe('the search field', () => {
  it('finds lines that are not in the page, and goes on with Enter', async () => {
    show({ lines: long })
    const field = page.getByRole('searchbox', { name: 'Search all 10,000 lines' })
    await userEvent.fill(field, 'ENTRY 99')
    // 99, 990 to 999, and 9900 to 9999.
    await expect.element(page.getByText('Line 99, 1 of 111')).toBeVisible()
    await expect.poll(() => row(99) !== null && inView(99)).toBe(true)
    expect(row(99)?.getAttribute('aria-current')).toBe('true')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByText('Line 990, 2 of 111')).toBeVisible()
    await expect.poll(() => row(990) !== null && inView(990)).toBe(true)
    await userEvent.keyboard('{Shift>}{Enter}{Enter}{/Shift}')
    await expect.element(page.getByText('Line 9999, 111 of 111')).toBeVisible()
    await userEvent.click(page.getByRole('button', { name: 'Next' }))
    await expect.element(page.getByText('Line 99, 1 of 111')).toBeVisible()
    await userEvent.fill(field, 'zebra')
    await expect.element(page.getByText('Lines: 0 of 10,000')).toBeVisible()
  })

  it('opens a long line as far as the words are', async () => {
    const lines = [...long]
    lines[8000] = `${'x'.repeat(2000)} needle ${'y'.repeat(9000)}`
    show({ lines })
    await userEvent.fill(page.getByRole('searchbox'), 'needle')
    await expect.poll(() => row(8001)?.textContent ?? '').toContain('needle')
    await expect.element(page.getByText('Line 8001, 1 of 1')).toBeVisible()
  })

  it('finds an emoji, and words after many of them', async () => {
    const lines = [...long]
    lines[8000] = `${`${TECHNOLOGIST}${ENGLAND}`.repeat(100)} needle ${'y'.repeat(9000)}`
    show({ lines })
    const field = page.getByRole('searchbox')
    await userEvent.fill(field, 'needle')
    await expect.poll(() => row(8001)?.textContent ?? '').toContain('needle')
    await expect.poll(() => row(8001)?.getAttribute('aria-current')).toBe('true')
    expect(row(8001)?.querySelector('[data-slot="untrusted-marker"]')).toBeNull()
    await userEvent.fill(field, ENGLAND)
    await expect.element(page.getByText('Line 8001, 1 of 1')).toBeVisible()
  })

  it('goes to the line, but does not open it, when the words are very far inside', async () => {
    const lines = [...long]
    lines[4] = `${'x'.repeat(200_000)} needle`
    show({ lines })
    await userEvent.fill(page.getByRole('searchbox'), 'needle')
    await expect.element(page.getByText('Line 5, 1 of 1')).toBeVisible()
    expect(row(5)?.textContent).not.toContain('needle')
    expect(row(5)?.textContent).toContain('Shortened: showing 300 of 200007 characters.')
  })
})

describe('a long line', () => {
  it('opens in steps until nothing is missing, and does not lose the focus', async () => {
    show({ lines: [`${'a'.repeat(6000)}END`] })
    const more = page.getByRole('button', { name: 'Show more (1)' })
    await expect.element(page.getByText('Shortened: showing 300 of 6003 characters.')).toBeVisible()
    await userEvent.click(more)
    await expect.element(page.getByText('Shortened: showing 5300 of 6003 characters.')).toBeVisible()
    await expect.element(more).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect.element(more).not.toBeInTheDocument()
    expect(textOf(1).textContent).toHaveLength(6003)
    expect(row(1)?.contains(document.activeElement)).toBe(true)
  })
})

describe('a long line of emoji', () => {
  it('is never cut inside one, also when more is shown', async () => {
    show({ lines: [`a${`${ENGLAND}${TECHNOLOGIST}`.repeat(300)}`] })
    const more = page.getByRole('button', { name: 'Show more (1)' })
    for (let step = 0; step < 2; step++) {
      await expect.element(page.getByText(/^Shortened/)).toBeVisible()
      expect(row(1)?.querySelector('[data-slot="untrusted-marker"]')).toBeNull()
      expect(textOf(1).textContent).toMatch(/(?:\u{E007F}|\u{1F4BB})$/u)
      if (step === 0) await userEvent.click(more)
    }
  })
})

describe('a letter that never ends', () => {
  it.each([
    ['joiners', '\u200D'],
    ['accents', ACUTE],
    ['selectors', SELECTOR],
  ])('opens in steps like every long line: %s', async (_name, char) => {
    const total = 6001
    show({ lines: [`a${char.repeat(total - 1)}END`, 'next line'] })
    const more = page.getByRole('button', { name: 'Show more (1)' })
    const markers = (): number => textOf(1).querySelectorAll('[data-slot="untrusted-marker"]').length
    await expect.element(page.getByText(/^Shortened/)).toBeVisible()
    expect(page.getByText(/^Shortened/).elements()).toHaveLength(1)
    expect(markers()).toBeLessThan(300)
    // A letter with 15 accents is higher than the line, but it cannot cover the page.
    expect(row(1)?.getBoundingClientRect().height).toBeLessThan(2000)
    while (more.elements().length > 0) await userEvent.click(more)
    expect(textOf(1).textContent).toMatch(/END$/)
    expect(markers()).toBe(total - 1 - (char === ACUTE ? 15 : 0))
    const end = textOf(1).lastElementChild?.firstChild as Node
    select(end, 0, textOf(2).firstChild?.firstChild as Node, 4)
    expect(copied()).toBe('END\nnext')
  })

  it('is found by the search, with the words after it', async () => {
    const lines = [...long]
    lines[8000] = `a${ACUTE.repeat(400)}${SELECTOR.repeat(400)} needle ${'y'.repeat(9000)}`
    show({ lines })
    await userEvent.fill(page.getByRole('searchbox'), 'needle')
    await expect.poll(() => row(8001)?.textContent ?? '').toContain('needle')
    await expect.element(page.getByText('Line 8001, 1 of 1')).toBeVisible()
    // The words are in view, although the line is higher than the box.
    await expect
      .poll(() => {
        const token = [...textOf(8001).children].find((child) => child.textContent.includes('needle'))
        const top = token?.getBoundingClientRect().top ?? -1
        const frame = box().getBoundingClientRect()
        return top >= frame.top - 1 && top < frame.bottom
      })
      .toBe(true)
  })
})

describe('copying', () => {
  it('leaves the numbers out of a selection', async () => {
    show({ lines: ['From: a@example.com', '  folded', 'To: b@example.org'], markedLines: [2] })
    await frames()
    select(textOf(1), 0, textOf(3), textOf(3).childNodes.length)
    expect(copied()).toBe('From: a@example.com\n  folded\nTo: b@example.org')
    await expect.element(page.getByText('Copied, with working addresses.')).toBeVisible()
  })

  it('takes a part of a line exactly, with hidden characters as people see them', async () => {
    show({ lines: [`\tinvoice${RLO}fdp.exe`, 'next line'] })
    await frames()
    const [, invoice, , end] = textOf(1).childNodes as unknown as [Node, Node, Node, Node]
    select(invoice.firstChild as Node, 2, end.firstChild as Node, 3)
    expect(copied()).toBe(`voice${SEEN_RLO}fdp`)
    select(invoice.firstChild as Node, 2, textOf(2).firstChild?.firstChild as Node, 4)
    expect(copied()).toBe(`voice${SEEN_RLO}fdp.exe\nnext`)
  })

  it('takes emoji whole, and finds its place after them', async () => {
    show({ lines: [`a${TECHNOLOGIST}b${ENGLAND}c${RLO}d${TECHNOLOGIST}\u200De`] })
    await frames()
    const [before, , between, , end] = textOf(1).childNodes as unknown as [Node, Node, Node, Node, Node]
    expect(textOf(1).childNodes).toHaveLength(5)
    select(before.firstChild as Node, 1, end.firstChild as Node, 1)
    expect(copied()).toBe(`${TECHNOLOGIST}b${ENGLAND}c${SEEN_RLO}d${TECHNOLOGIST}${'[U+200D]'}e`)
    // From after the first emoji to before the last one.
    select(before.firstChild as Node, 1 + TECHNOLOGIST.length, between.firstChild as Node, 1)
    expect(copied()).toBe(`b${ENGLAND}c${SEEN_RLO}d`)
    // Browsers select an emoji whole. Should one end inside, the joiner is written out.
    select(before.firstChild as Node, 1, before.firstChild as Node, 1 + TECHNOLOGIST.length - 2)
    expect(copied()).toBe(`\u{1F469}\u{1F3FD}${'[U+200D]'}`)
  })

  it('finds its place after selectors and accents that have markers, and after those that have none', async () => {
    const name = `\u845B${SELECTOR}`
    show({ lines: [`a${SELECTOR}\uFE0Fb${name}${SELECTOR}c${ACUTE.repeat(17)}d`] })
    await frames()
    const tokens = [...textOf(1).children]
    expect(tokens.map((token) => (token.matches('[data-slot="untrusted-marker"]') ? 'marker' : token.textContent))).toEqual([
      'a',
      'marker',
      'marker',
      `b${name}`,
      'marker',
      `c${ACUTE.repeat(15)}`,
      'marker',
      'marker',
      'd',
    ])
    const text = (index: number): Node => tokens[index]?.firstChild as Node
    const [SEEN, ACCENTS] = [`[U+E0100]`, '[U+0301]'.repeat(2)]
    select(text(0), 0, text(8), 1)
    expect(copied()).toBe(`a${SEEN}[U+FE0F]b${name}${SEEN}c${ACUTE.repeat(15)}${ACCENTS}d`)
    select(text(3), 1, text(5), 1)
    expect(copied()).toBe(`${name}${SEEN}c`)
    // From inside the accents: those after them still have their markers.
    select(text(5), 10, text(8), 1)
    expect(copied()).toBe(`${ACUTE.repeat(6)}${ACCENTS}d`)
    select(text(8), 0, text(8), 1)
    expect(copied()).toBe('d')
  })

  it('has every line between two that are far apart, also those not in the page', async () => {
    show({ lines: long })
    await frames()
    const from = textOf(2).firstChild?.firstChild as Node
    select(from, 6, from, 7)
    await frames()
    box().scrollTop = box().scrollHeight
    await frames()
    expect(row(5000)).toBeNull()
    document.getSelection()?.extend(textOf(COUNT).firstChild?.firstChild as Node, 5)
    await frames()
    const lines = copied()?.split('\n') ?? []
    expect(lines).toHaveLength(COUNT - 1)
    expect(lines[0]).toBe('2')
    expect(lines[4998]).toBe(long[4999])
    expect(lines.at(-1)).toBe('entry')
  })

  it('selects everything with Ctrl+A in the box, long lines included', async () => {
    const lines = [...long.slice(0, 999), 'z'.repeat(2000)]
    show({ lines })
    await frames()
    box().focus()
    const key = 'ControlOrMeta'
    await userEvent.keyboard(`{${key}>}a{/${key}}`)
    expect(copied()).toBe(lines.join('\n'))
  })

  it('says so when a copy of the page has only the lines in view', async () => {
    show({ lines: long })
    await frames()
    document.getSelection()?.selectAllChildren(document.body)
    expect(copied()).toBeNull()
    await expect.element(page.getByText(/^Copied, with working addresses\. Lines: \d+ of 10,000$/)).toBeVisible()
  })

  it('says that addresses work when a copy of the page has the lines too', async () => {
    show({ lines: ['a', 'b'] })
    await frames()
    document.getSelection()?.selectAllChildren(document.body)
    expect(copied()).toBeNull()
    await expect.element(page.getByText('Copied, with working addresses.')).toBeVisible()
  })
})

describe('a short text', () => {
  it('takes no focus, and has every line in the page', async () => {
    show({ lines: long.slice(0, 200) })
    await expect.element(page.getByRole('list')).toBeInTheDocument()
    expect(numbers()).toHaveLength(200)
    expect(box().hasAttribute('tabindex')).toBe(false)
  })

  it('scrolls in its own box with maxLines, and Tab stops there', async () => {
    show({ lines: long.slice(0, 200), maxLines: 5, scrollToLine: 150 })
    await expect.poll(() => row(150) !== null && inView(150)).toBe(true)
    expect(box().clientHeight).toBe(176)
    await expect.poll(() => box().tabIndex).toBe(0)
  })

  it('keeps the number in place when long lines scroll sideways', async () => {
    show({ lines: ['a'.repeat(280)], wrap: false })
    await expect.element(page.getByRole('list')).toBeInTheDocument()
    await frames()
    expect(box().scrollWidth).toBeGreaterThan(box().clientWidth)
    const number = row(1)?.firstElementChild as HTMLElement
    const before = number.getBoundingClientRect().left
    box().scrollLeft = 300
    await frames()
    expect(number.getBoundingClientRect().left).toBe(before)
  })
})
