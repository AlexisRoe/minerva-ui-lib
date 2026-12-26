/*
 * HexView, page by page: what is asked for, what is shown meanwhile, and where people are then.
 * The arithmetic is in src/security/hex-pages.test.ts.
 */

import { ActionBar, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
import { BottomNav, BottomNavItem } from 'minerva-ui-lib/minerva/bottom-nav'
import { type ByteSource, HexView } from 'minerva-ui-lib/security'
import { type ReactNode, StrictMode, useRef, useState } from 'react'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

const GB = 1024 ** 3

interface Request {
  offset: number
  length: number
  signal: AbortSignal
  /** Answers with this many bytes, each with the value of its page: 0 for the first 256, then 1 and so on. */
  answer: (length?: number) => void
  fail: () => void
}
/** A source whose answers come when the test says so. */
function slow(size?: number): { source: ByteSource; asked: Request[] } {
  const asked: Request[] = []
  const read: ByteSource['read'] = (offset, length, signal) =>
    new Promise((resolve, reject) => {
      asked.push({
        offset,
        length,
        signal,
        answer: (given = length) => resolve(new Uint8Array(given).fill(Math.floor(offset / 256))),
        fail: () => reject(new Error('https://evil.example/4D5A')),
      })
    })
  return { source: { size, read }, asked }
}
/** A source that answers at once, as far as its file goes. Each byte has the value of its page. */
function quick(size: number, told: number | undefined = size): { source: ByteSource; asked: [number, number][] } {
  const asked: [number, number][] = []
  const read: ByteSource['read'] = async (offset, length) => {
    asked.push([offset, length])
    return Uint8Array.from({ length: Math.max(0, Math.min(length, size - offset)) }, (_, index) => Math.floor((offset + index) / 256) % 256)
  }
  return { source: { size: told, read }, asked }
}

const tree = (node: ReactNode): ReactNode => <I18nextProvider i18n={testI18n()}>{node}</I18nextProvider>
/** Without StrictMode where requests are counted, because it starts each effect twice. */
const show = (props: { source: ByteSource } | { bytes: Uint8Array }, strict = false): void => {
  const view = <HexView fileName="invoice.pdf" {...props} />
  render(tree(strict ? <StrictMode>{view}</StrictMode> : view))
}

/** Something in the app that changes later. */
function Changing<T>({
  initial,
  onReady,
  children,
}: {
  initial: T
  onReady: (change: (value: T) => void) => void
  children: (value: T) => ReactNode
}): ReactNode {
  const [value, setValue] = useState(initial)
  onReady(setValue)
  return children(value)
}
/** Renders something that depends on a value, and gives back what changes the value. */
function showChanging<T>(initial: T, children: (value: T) => ReactNode): (value: T) => void {
  let change: (value: T) => void = () => undefined
  const onReady = (set: (value: T) => void): void => {
    change = set
  }
  render(
    tree(
      <Changing initial={initial} onReady={onReady}>
        {children}
      </Changing>,
    ),
  )
  return (value) => change(value)
}
/** An app with everything that can stay at the bottom of the window. */
function Phone({ bar = false, nav = false }: { bar?: boolean; nav?: boolean }): ReactNode {
  const title = useRef<HTMLHeadingElement>(null)
  const [{ source }] = useState(() => quick(GB))
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 ref={title}>Attachment</h1>
      <HexView fileName="invoice.pdf" source={source} />
      <p className="h-200">What the backend found</p>
      <ActionBar aria-label="Report" open={bar} finalFocus={title}>
        <ActionBarMessage>One report is waiting</ActionBarMessage>
      </ActionBar>
      {nav && (
        <BottomNav>
          <BottomNavItem href="/" icon={null}>
            Reports
          </BottomNavItem>
        </BottomNav>
      )}
    </div>
  )
}

const cells = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('td[data-offset]')]
const cell = (offset: number): HTMLElement => {
  const found = document.querySelector<HTMLElement>(`td[data-offset="${offset}"]`)
  if (!found) throw new Error(`Byte ${offset} is not in the page.`)
  return found
}
/** The first offset shown, and the number in that byte. */
const first = (): [number, string] => [Number(cells()[0]?.dataset.offset), cells()[0]?.textContent ?? '']
const focused = (): number => Number((document.activeElement as HTMLElement | null)?.dataset.offset ?? Number.NaN)
const chosen = (): number[] => [...document.querySelectorAll<HTMLElement>('td[aria-selected=true]')].map((byte) => Number(byte.dataset.offset))
const button = (name: string) => page.getByRole('button', { name })
const next = () => button('Go to next page')
const previous = () => button('Go to previous page')
const field = () => page.getByRole('textbox', { name: 'Go to offset' })
const news = (): string => document.querySelector('[data-slot="hex-view-status"]')?.textContent ?? ''
const goTo = async (text: string): Promise<void> => {
  await userEvent.fill(field(), text)
  await userEvent.keyboard('{Enter}')
}
const settled = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))))

beforeEach(async () => {
  await page.viewport(1280, 800)
  document.documentElement.scrollTop = 0
})

describe('what is asked for', () => {
  it('is one page of a file of 1 GB, and one more for each step', async () => {
    const { source, asked } = quick(GB)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    expect(asked).toEqual([[0, 256]])
    await userEvent.click(next())
    await expect.poll(first).toEqual([256, '01'])
    expect(asked).toEqual([
      [0, 256],
      [256, 256],
    ])
    await expect.element(page.getByText('1.1 GB, bytes 256 to 511 shown')).toBeVisible()
  })

  it('is nothing for a page people have just seen', async () => {
    const { source, asked } = quick(GB)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(next())
    await expect.poll(first).toEqual([256, '01'])
    await userEvent.click(previous())
    await expect.poll(first).toEqual([0, '00'])
    expect(asked).toHaveLength(2)
  })

  it('never goes beyond the end', async () => {
    const { source, asked } = quick(300)
    show({ source })
    await userEvent.click(next())
    await expect.poll(first).toEqual([256, '01'])
    expect(asked.at(-1)).toEqual([256, 44])
    expect(cells()).toHaveLength(44)
  })

  it('is cancelled when people go on, and when the view goes away', async () => {
    const { source, asked } = slow(GB)
    const { unmount } = render(tree(<HexView fileName="invoice.pdf" source={source} />))
    await expect.poll(() => asked).toHaveLength(1)
    await userEvent.click(next())
    await expect.poll(() => asked).toHaveLength(2)
    expect(asked.map(({ signal }) => signal.aborted)).toEqual([true, false])
    unmount()
    expect(asked[1]?.signal.aborted).toBe(true)
  })

  it('is right beyond 4 GB', async () => {
    const { source, asked } = quick(6 * GB)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    await goTo('0x140000011')
    await expect.poll(() => first()[0]).toBe(5 * GB + 16)
    expect(asked.at(-1)).toEqual([5 * GB + 16, 256])
    await expect.poll(focused).toBe(5 * GB + 17)
    expect(document.activeElement?.getAttribute('aria-label')).toContain('offset 0x140000011')
  })
})

describe('a late answer', () => {
  it('never shows, whatever the order', async () => {
    const { source, asked } = slow(GB)
    show({ source })
    await expect.poll(() => asked).toHaveLength(1)
    await userEvent.click(next())
    await userEvent.click(next())
    await expect.poll(() => asked).toHaveLength(3)
    asked[2]?.answer()
    await expect.poll(first).toEqual([512, '02'])
    asked[0]?.answer()
    asked[1]?.fail()
    await settled()
    expect(first()).toEqual([512, '02'])
    expect(document.querySelector('[data-slot="hex-view-problem"]')).toBeNull()
  })

  it('never shows in another file', async () => {
    const [one, other] = [slow(GB), slow(GB)]
    const change = showChanging(one.source, (source) => <HexView fileName="invoice.pdf" source={source} />)
    await userEvent.click(next())
    await expect.poll(() => one.asked).toHaveLength(2)
    change(other.source)
    await expect.poll(() => other.asked.map(({ offset }) => offset)).toEqual([0])
    one.asked[1]?.answer()
    await settled()
    expect(first()).toEqual([0, ''])
    other.asked[0]?.answer()
    await expect.poll(first).toEqual([0, '00'])
  })
})

describe('while a page loads', () => {
  it('the rows stay without values, and so does the place of people', async () => {
    const { source, asked } = slow(GB)
    show({ source }, true)
    await expect.poll(() => asked.length).toBeGreaterThan(0)
    asked.at(-1)?.answer()
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(37))
    const { height } = page.getByRole('grid').element().getBoundingClientRect()
    await userEvent.keyboard('{PageDown}')
    await expect.poll(first).toEqual([256, ''])
    expect(page.getByRole('grid').element().getBoundingClientRect().height).toBe(height)
    expect(page.getByRole('grid').element().getAttribute('aria-busy')).toBe('true')
    expect(focused()).toBe(293)
    expect(news()).toBe('')
    asked.at(-1)?.answer()
    await expect.poll(first).toEqual([256, '01'])
    expect([focused(), chosen()]).toEqual([293, [293]])
    expect(news()).toBe('bytes 256 to 511 shown')
  })
})

describe('the keys', () => {
  it('turn pages at the same place, and stop at both ends', async () => {
    const { source } = quick(600)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(37))
    const steps: [string, number, number][] = [
      ['PageDown', 256, 293],
      ['PageDown', 512, 549],
      // No page after this one: its last row.
      ['PageDown', 512, 597],
      ['PageUp', 256, 341],
      ['PageUp', 0, 85],
      ['PageUp', 0, 5],
    ]
    for (const [key, start, at] of steps) {
      await userEvent.keyboard(`{${key}}`)
      await expect.poll(() => [key, first()[0], focused(), chosen()]).toEqual([key, start, at, [at]])
    }
  })

  it('choose inside the page with Shift, so that a copy has one page at most', async () => {
    const { source } = quick(600)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(0))
    await userEvent.keyboard('{Shift>}')
    await userEvent.keyboard('{PageDown}')
    await userEvent.keyboard('{/Shift}')
    expect(first()[0]).toBe(0)
    expect(chosen()).toHaveLength(241)
  })

  it('work for bytes the app has as well', async () => {
    show({ bytes: Uint8Array.from({ length: 600 }, (_, index) => Math.floor(index / 256)) })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(1))
    await userEvent.keyboard('{PageDown}')
    await expect.poll(() => [first(), focused()]).toEqual([[256, '01'], 257])
  })
})

describe('Previous and Next', () => {
  it('keep the focus also when there is no page any more', async () => {
    const { source } = quick(600)
    show({ source })
    await expect.element(previous()).toHaveAttribute('aria-disabled', 'true')
    ;(next().element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(first).toEqual([256, '01'])
    await userEvent.keyboard('{Enter}')
    await expect.poll(first).toEqual([512, '02'])
    await expect.element(next()).toHaveAttribute('aria-disabled', 'true')
    expect(document.activeElement).toBe(next().element())
    await userEvent.keyboard('{Enter}')
    expect(first()).toEqual([512, '02'])
    expect(news()).toBe('bytes 512 to 599 shown')
  })

  it('leave nothing chosen from the page before', async () => {
    const { source } = quick(600)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(3))
    await userEvent.click(next())
    await expect.poll(first).toEqual([256, '01'])
    expect(chosen()).toEqual([])
    expect(document.querySelector('[data-slot="hex-view-choice"]')).toBeNull()
  })
})

describe('Go to offset', () => {
  it('leads to the byte, which is chosen then', async () => {
    const { source } = quick(GB)
    show({ source })
    await goTo('0x1234')
    await expect.poll(() => [first()[0], focused(), chosen()]).toEqual([0x1230, 0x1234, [0x1234]])
    await expect.element(page.getByText(/^Offset 0x00001234, 1 byte chosen/)).toBeVisible()
    await userEvent.fill(field(), '512')
    await userEvent.click(button('Go'))
    await expect.poll(() => [first()[0], focused()]).toEqual([512, 512])
  })

  it.each(['600', '0x258', '-1', 'abc', ''])('refuses %j, says why and stays', async (text) => {
    const { source, asked } = quick(600)
    show({ source })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.fill(field(), text)
    await userEvent.click(button('Go'))
    await expect.element(field()).toHaveAttribute('aria-invalid', 'true')
    await expect.element(field()).toHaveAccessibleDescription(/This file has no such offset\./)
    await expect.element(field()).toHaveFocus()
    expect(news()).toContain('This file has no such offset.')
    expect([first(), asked.length]).toEqual([[0, '00'], 1])
    await userEvent.type(field(), '1')
    await expect.element(field()).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('refuses it also if only the answer shows that it is not in the file', async () => {
    const { source } = quick(600, undefined)
    show({ source: { read: source.read } })
    await expect.poll(first).toEqual([0, '00'])
    await goTo('5000')
    await expect.element(field()).toHaveAttribute('aria-invalid', 'true')
    await expect.element(field()).toHaveFocus()
    await expect.poll(first).toEqual([0, '00'])
  })

  it('does not take the focus from somebody who has gone on', async () => {
    const { source, asked } = slow(GB)
    show({ source })
    render(<input aria-label="Elsewhere" />)
    await goTo('4096')
    await expect.poll(() => asked.at(-1)?.offset).toBe(4096)
    await userEvent.click(page.getByRole('textbox', { name: 'Elsewhere' }))
    asked.at(-1)?.answer()
    await expect.poll(first).toEqual([4096, '10'])
    await settled()
    await expect.element(page.getByRole('textbox', { name: 'Elsewhere' })).toHaveFocus()
  })

  it('sends no form around it', async () => {
    const { source } = quick(GB)
    const send = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    render(
      tree(
        <form onSubmit={send}>
          <HexView fileName="invoice.pdf" source={source} />
        </form>,
      ),
    )
    await goTo('512')
    await expect.poll(focused).toBe(512)
    expect(send).not.toHaveBeenCalled()
  })
})

describe('a page that fails', () => {
  it('says so, offers another try, and people stay where they are', async () => {
    const { source, asked } = slow(GB)
    const log = vi.spyOn(console, 'error')
    onTestFinished(() => log.mockRestore())
    show({ source })
    await expect.poll(() => asked).toHaveLength(1)
    asked[0]?.answer()
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(37))
    await userEvent.keyboard('{PageDown}')
    await expect.poll(() => asked).toHaveLength(2)
    asked[1]?.fail()
    await expect.element(button('Try again')).toHaveFocus()
    expect(news()).toBe('These bytes could not be loaded.')
    expect(document.body.textContent).not.toContain('evil.example')
    expect(log).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => asked).toHaveLength(3)
    expect(asked[2]?.offset).toBe(256)
    expect(focused()).toBe(293)
    asked[2]?.answer()
    await expect.poll(first).toEqual([256, '01'])
    expect([focused(), chosen()]).toEqual([293, [293]])
  })

  it('takes no focus from somebody who is elsewhere, and leaves the way to other pages', async () => {
    const { source, asked } = slow(GB)
    show({ source })
    await expect.poll(() => asked).toHaveLength(1)
    asked[0]?.fail()
    await expect.element(button('Try again')).toBeVisible()
    expect(document.activeElement).toBe(document.body)
    await userEvent.click(next())
    await expect.poll(() => asked.at(-1)?.offset).toBe(256)
    asked.at(-1)?.answer()
    await expect.poll(first).toEqual([256, '01'])
  })

  it('covers a source that throws at once', async () => {
    const read = (): never => {
      throw new Error('no')
    }
    show({ source: { size: 10, read } })
    await expect.element(page.getByText('These bytes could not be loaded.').first()).toBeVisible()
  })

  it.each([
    ['too long', 257],
    ['too short', 255],
  ])('refuses an answer that is %s', async (_, length) => {
    const { source, asked } = slow(GB)
    show({ source })
    await expect.poll(() => asked).toHaveLength(1)
    asked[0]?.answer(length)
    await expect.element(page.getByText('The answer has the wrong length, so it is not shown.').first()).toBeVisible()
    expect(cells()).toEqual([])
    await expect.element(button('Try again')).toBeVisible()
  })
})

describe('a file of unknown size', () => {
  it('ends where the answers end', async () => {
    const { source } = quick(300)
    show({ source: { read: source.read } })
    await expect.element(page.getByText('bytes 0 to 255 shown')).toBeVisible()
    expect(page.getByRole('grid').element().getAttribute('aria-rowcount')).toBe('-1')
    await userEvent.click(next())
    await expect.element(page.getByText('300 bytes, bytes 256 to 299 shown')).toBeVisible()
    expect(page.getByRole('grid').element().getAttribute('aria-rowcount')).toBe('19')
    await expect.element(next()).toHaveAttribute('aria-disabled', 'true')
  })

  it('goes back if there is nothing more, with everybody at their place', async () => {
    const { source } = quick(256)
    show({ source: { read: source.read } })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(37))
    await userEvent.keyboard('{PageDown}')
    await expect.element(page.getByText('256 bytes', { exact: true })).toBeVisible()
    await expect.poll(() => [first(), focused(), chosen()]).toEqual([[0, '00'], 37, [37]])
    await expect.element(next()).toHaveAttribute('aria-disabled', 'true')
  })

  it('can be empty, and people in the table stay in the view', async () => {
    const { source, asked } = slow()
    show({ source })
    await expect.poll(() => asked).toHaveLength(1)
    await userEvent.click(cell(3))
    asked[0]?.answer(0)
    await expect.element(page.getByText('This file is empty.')).toBeVisible()
    expect(document.querySelector('[data-slot="hex-view"]')?.contains(document.activeElement)).toBe(true)
  })
})

describe('a wanted offset', () => {
  it('is shown at first, and when it changes, without taking the focus or choosing', async () => {
    const { source, asked } = quick(GB)
    await page.viewport(320, 500)
    const want = showChanging(4100, (offset) => <HexView fileName="invoice.pdf" source={source} scrollToOffset={offset} />)
    await expect.poll(first).toEqual([4096, '10'])
    expect(asked).toEqual([[4096, 256]])
    expect(document.documentElement.scrollTop).toBe(0)
    document.documentElement.scrollTop = 1500
    want(8200)
    await expect.poll(first).toEqual([8192, '20'])
    await settled()
    const { top, bottom } = cell(8200).getBoundingClientRect()
    expect(top).toBeGreaterThanOrEqual(0)
    expect(bottom).toBeLessThanOrEqual(500)
    expect([document.activeElement, chosen()]).toEqual([document.body, []])
    // Tab goes there first.
    expect(cell(8200).tabIndex).toBe(0)
  })
})

describe('the sentence on a phone', () => {
  const line = (): HTMLElement => document.querySelector('[data-slot="hex-view-said"]') as HTMLElement
  const inView = (element: Element): boolean => {
    const { top, bottom } = element.getBoundingClientRect()
    return top >= -0.5 && bottom <= window.innerHeight + 0.5
  }
  const covered = (element: Element): boolean => {
    const [one, other] = [element.getBoundingClientRect(), line().getBoundingClientRect()]
    return one.bottom > other.top + 0.5 && one.top < other.bottom - 0.5
  }
  beforeEach(async () => {
    await page.viewport(320, 640)
  })

  it('is in view for a byte at the top of the table', async () => {
    render(tree(<Phone />))
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(2))
    await expect.element(page.getByText(/^Offset 0x00000002, 1 byte chosen/)).toBeVisible()
    expect(page.getByRole('grid').element().getBoundingClientRect().height).toBeGreaterThan(1500)
    expect(inView(line())).toBe(true)
  })

  it.each([
    ['alone', {}],
    ['with an ActionBar', { bar: true }],
    ['with a BottomNav', { nav: true }],
    ['with both', { bar: true, nav: true }],
  ])('never covers the byte with the focus or another bar, %s', async (_, props) => {
    render(tree(<Phone {...props} />))
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(0))
    const bars = [...document.querySelectorAll('[data-slot="action-bar"][data-open], [data-slot="bottom-nav"]')]
    expect(bars).toHaveLength(Object.keys(props).length)
    for (const key of [...Array(31).fill('ArrowDown'), ...Array(31).fill('ArrowUp')]) {
      await userEvent.keyboard(`{${key}}`)
      await settled()
      const at = document.activeElement as HTMLElement
      expect([focused(), covered(at), inView(at), bars.some(covered)]).toEqual([focused(), false, true, false])
      for (const bar of bars) expect(at.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.getBoundingClientRect().top + 0.5)
    }
  })

  it('moves up when an ActionBar opens, and the byte with it', async () => {
    const open = showChanging(false, (bar) => <Phone bar={bar} />)
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(0))
    for (let row = 0; row < 12; row++) await userEvent.keyboard('{ArrowDown}')
    open(true)
    const bar = page.getByRole('region', { name: 'Report' })
    await expect.element(bar).toBeVisible()
    await settled()
    expect(line().getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.element().getBoundingClientRect().top + 0.5)
    expect([covered(document.activeElement as Element), inView(document.activeElement as Element)]).toEqual([false, true])
  })

  it('uncovers a byte at the bottom of the window after the tap, and chooses only that one', async () => {
    render(tree(<Phone />))
    await expect.poll(first).toEqual([0, '00'])
    const last = cells().findLast((byte) => byte.getBoundingClientRect().bottom <= window.innerHeight) as HTMLElement
    await userEvent.click(last)
    await settled()
    expect(chosen()).toEqual([Number(last.dataset.offset)])
    expect([covered(last), inView(last)]).toEqual([false, true])
  })

  it('stands above the page buttons at the end of the table', async () => {
    render(tree(<Phone />))
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(2))
    for (const element of [previous().element(), next().element(), field().element(), button('Go').element()]) {
      element.scrollIntoView({ block: 'end' })
      await settled()
      expect([element.textContent, covered(element)]).toEqual([element.textContent, false])
    }
  })

  it('leaves with the table, and takes no room on a very low window', async () => {
    render(tree(<Phone />))
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(2))
    page.getByText('What the backend found').element().scrollIntoView({ block: 'start' })
    await settled()
    expect(line().getBoundingClientRect().bottom).toBeLessThan(0)
    await page.viewport(320, 400)
    expect(getComputedStyle(line()).position).toBe('static')
  })

  it('stays below the box on a wide window', async () => {
    await page.viewport(1280, 640)
    render(tree(<Phone />))
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(cell(2))
    expect(getComputedStyle(line()).position).toBe('static')
    expect(line().getBoundingClientRect().top).toBeGreaterThan(next().element().getBoundingClientRect().bottom)
  })
})

describe('the way to other pages on a phone', () => {
  it('fits, in the order people see, and keeps the focus when the width changes', async () => {
    const { source } = quick(GB)
    show({ source })
    const names = (): (string | null)[] =>
      [...document.querySelectorAll<HTMLElement>('[data-slot="hex-view-pages"] :is(button, input)')].map(
        (element) => element.getAttribute('aria-label') ?? (element.textContent || 'field'),
      )
    await expect.poll(names).toEqual(['Go to previous page', 'field', 'Go', 'Go to next page'])
    ;(field().element() as HTMLElement).focus()
    await page.viewport(320, 640)
    await expect.poll(names).toEqual(['field', 'Go', 'Go to previous page', 'Go to next page'])
    await expect.element(field()).toHaveFocus()
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
    await page.viewport(1280, 640)
    await expect.poll(names).toEqual(['Go to previous page', 'field', 'Go', 'Go to next page'])
    await expect.element(field()).toHaveFocus()
  })
})
