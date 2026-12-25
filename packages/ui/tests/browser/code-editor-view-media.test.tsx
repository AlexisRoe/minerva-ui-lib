/* CodeEditorView in a contrast theme and on paper, where nothing scrolls. */

import { CodeEditorView } from 'minerva-ui-lib/security'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, it, vi } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

// 1,000 lines in place of 10,000: a slow computer needs many seconds for those, in development.
vi.mock('../../src/security/lines.ts', async (original) => ({ ...(await original<typeof import('../../src/security/lines.ts')>()), PAPER_LINES: 1000 }))

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

afterEach(async () => {
  window.dispatchEvent(new Event('afterprint'))
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

async function show(count: number): Promise<{ list: HTMLElement; box: HTMLElement; number: (line: number) => HTMLElement }> {
  render(
    <I18nextProvider i18n={testI18n()}>
      <CodeEditorView title="Header" lines={Array.from({ length: count }, (_, index) => `entry ${index + 1}`)} markedLines={[2]} />
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('list')).toBeInTheDocument()
  const list = page.getByRole('list').element() as HTMLElement
  // Once it listens.
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
  return {
    list,
    box: list.parentElement as HTMLElement,
    number: (line) => list.querySelector(`[data-line="${line}"]`)?.firstElementChild as HTMLElement,
  }
}

it('keeps the mark in a contrast theme: its number is reversed', async () => {
  await emulate('', true)
  const { number } = await show(3)
  const [plain, marked] = [getComputedStyle(number(1)), getComputedStyle(number(2))]
  expect(marked.backgroundColor).not.toBe(plain.backgroundColor)
  expect(marked.color).not.toBe(marked.backgroundColor)
})

it('prints black on white from the dark ground, with the mark', async () => {
  document.documentElement.dataset.ground = 'night'
  const { number } = await show(3)
  await emulate('print', false)
  const marked = getComputedStyle(number(2))
  expect([marked.backgroundColor, marked.color, marked.printColorAdjust]).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'exact'])
})

it('prints every line of a long text, without a box, a gap or the search field', async () => {
  const { list, box } = await show(900)
  box.scrollTop = 14_000
  await new Promise((resolve) => requestAnimationFrame(resolve))
  const before = box.scrollTop
  // In the order of a browser that prints.
  window.dispatchEvent(new Event('beforeprint'))
  await emulate('print', false)
  expect(list.children).toHaveLength(900)
  expect(box.scrollHeight).toBe(box.clientHeight)
  const tops = [...list.children].map((line) => line.getBoundingClientRect())
  for (const [index, { top }] of tops.entries()) if (index > 0) expect(Math.abs(top - (tops[index - 1]?.bottom ?? 0))).toBeLessThan(1)
  await expect.element(page.getByRole('searchbox')).not.toBeInTheDocument()
  // Back on the screen, people are where they were.
  await emulate('', false)
  window.dispatchEvent(new Event('afterprint'))
  expect(list.children.length).toBeLessThan(150)
  expect(Math.abs(box.scrollTop - before)).toBeLessThanOrEqual(1)
})

it('prints no more lines than the limit, and says so', async () => {
  const { list } = await show(1050)
  // Hidden on the screen.
  expect(
    page
      .getByText(/^Lines: \d+ of 1,050$/)
      .element()
      .checkVisibility(),
  ).toBe(false)
  // In the order of a browser that prints.
  window.dispatchEvent(new Event('beforeprint'))
  await emulate('print', false)
  expect(list.children).toHaveLength(1000)
  await expect.element(page.getByText('Lines: 1,000 of 1,050')).toBeVisible()
})
