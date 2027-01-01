/* FindingMarker: a button or decoration, its name, and text from outside in the name. */

import { FindingMarker } from 'minerva-ui-lib/minerva/finding-marker'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const render = (node: ReactNode, language = 'en') => renderNode(<I18nextProvider i18n={testI18n(language)}>{node}</I18nextProvider>)
const marker = (): Element | null => document.querySelector('[data-slot="finding-marker"]')
const nameOf = async (summary: string): Promise<string | null> => {
  render(<FindingMarker number={5} state="suspicious" summary={summary} onClick={() => undefined} />)
  await expect.element(page.getByRole('button')).toBeVisible()
  return page.getByRole('button').element().getAttribute('aria-label')
}

it('is a button named after the number and the summary, and calls the app by mouse and keyboard', async () => {
  const onClick = vi.fn()
  render(<FindingMarker number={5} state="suspicious" summary="Replies go to another domain" onClick={onClick} />)
  const button = page.getByRole('button', { name: 'Finding 5: Replies go to another domain', exact: true })
  await expect.element(button).toHaveTextContent('5')
  await userEvent.click(button)
  await userEvent.tab()
  await userEvent.tab({ shift: true })
  ;(button.element() as HTMLElement).focus()
  await userEvent.keyboard('{Enter}')
  expect(onClick).toHaveBeenCalledTimes(2)
})

it('never sends a form', async () => {
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
  render(
    <form onSubmit={onSubmit}>
      <FindingMarker number={1} state="warning" summary="Urgent words" onClick={() => undefined} />
    </form>,
  )
  await userEvent.click(page.getByRole('button'))
  expect(onSubmit).not.toHaveBeenCalled()
})

it('speaks the language of the page', async () => {
  render(<FindingMarker number={5} state="warning" summary="Eilige Worte" onClick={() => undefined} />, 'de')
  await expect.element(page.getByRole('button', { name: 'Befund 5: Eilige Worte' })).toBeVisible()
})

it('is hidden from screen readers and no tab stop without onClick', async () => {
  render(
    <p>
      <FindingMarker number={5} state="passed" /> Finding 5
    </p>,
  )
  await expect.element(page.getByText('Finding 5')).toBeVisible()
  expect(marker()).toHaveAttribute('aria-hidden', 'true')
  expect(marker()?.tagName).toBe('SPAN')
  expect(page.getByRole('button').elements()).toHaveLength(0)
  await userEvent.tab()
  expect(marker()).not.toHaveFocus()
})

it('puts no hidden character into the name, but says that there was one', async () => {
  const name = await nameOf('The file invoice\u202Efdp.exe\u200B')
  expect(name).toBe('Finding 5: The file invoice [Hidden character: right-to-left override] fdp.exe [Hidden character: zero-width space]')
})

it('takes markup, placeholders and references to other texts as plain text', async () => {
  const summary = '<img src=x> {{number}} $t(overlay.close) & "quoted"'
  expect(await nameOf(summary)).toBe(`Finding 5: ${summary}`)
  expect(document.querySelector('[data-slot="finding-marker"] img')).toBeNull()
})

it('cuts a very long summary in the name', async () => {
  const name = await nameOf('a'.repeat(5000))
  expect(name).toBe(`Finding 5: ${'a'.repeat(300)}…`)
})

it('is a square of 24 pixels, and grows only sideways for a long number', async () => {
  render(
    <>
      <FindingMarker number={5} state="warning" />
      <FindingMarker number={1234} state="warning" />
    </>,
  )
  await expect.element(page.getByText('1234')).toBeVisible()
  const [short, long] = [...document.querySelectorAll('[data-slot="finding-marker"]')].map((element) => element.getBoundingClientRect())
  expect([short?.width, short?.height]).toEqual([24, 24])
  expect(long?.height).toBe(24)
  expect(long?.width).toBeGreaterThan(24)
})
