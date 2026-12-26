/* What a story cannot show about Term: real keys, a narrow line, and the rest of its sentence. */

import { Term } from 'minerva-ui-lib/components/term'
import { Text } from 'minerva-ui-lib/components/text'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const render = (node: ReactNode) => renderNode(<I18nextProvider i18n={testI18n()}>{node}</I18nextProvider>)
const sentence = (
  <Text>
    The <Term word="domain">The end of an address.</Term> stands at the end.
  </Text>
)

// The mouse stays where it was, and the next file may have a button there.
afterEach(() => userEvent.unhover(document.body))

it.each(['{Enter}', ' '])('opens with the real key "%s" and gives the focus back on Escape', async (key) => {
  render(sentence)
  const word = page.getByRole('button', { name: 'domain' })
  await expect.element(word).toBeVisible()
  await userEvent.keyboard('{Tab}')
  await expect.element(word).toHaveFocus()
  await userEvent.keyboard(key)
  await expect.element(page.getByRole('dialog', { name: 'domain' })).toBeVisible()
  await expect.element(page.getByText('The end of an address.')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await expect.element(word).toHaveFocus()
})

it('closes on a press outside, and never opens by hovering', async () => {
  render(sentence)
  const word = page.getByRole('button', { name: 'domain' })
  await userEvent.hover(word)
  await new Promise((resolve) => setTimeout(resolve, 700))
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await userEvent.click(word)
  await expect.element(page.getByRole('dialog', { name: 'domain' })).toBeVisible()
  await userEvent.click(page.getByText(/stands at the end/), { position: { x: 1, y: 1 } })
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

it('looks like the sentence around it, and moves none of its lines', async () => {
  render(
    <>
      {sentence}
      <Text data-testid="plain">The domain stands at the end.</Text>
    </>,
  )
  const word = page.getByRole('button', { name: 'domain' })
  await expect.element(word).toBeVisible()
  const own = getComputedStyle(word.element())
  const text = word.element().parentElement as HTMLElement
  const around = getComputedStyle(text)
  for (const name of ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'color'] as const) expect(own[name], name).toBe(around[name])
  expect(text.offsetHeight).toBe((page.getByTestId('plain').element() as HTMLElement).offsetHeight)
})

it('does not send the form it stands in', async () => {
  const send = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
  render(<form onSubmit={send}>{sentence}</form>)
  await userEvent.click(page.getByRole('button', { name: 'domain' }))
  await expect.element(page.getByRole('dialog', { name: 'domain' })).toBeVisible()
  expect(send).not.toHaveBeenCalled()
})

it('breaks a long word instead of leaving a narrow page', async () => {
  render(
    <div className="w-40">
      <Text>
        A <Term word="Donaudampfschifffahrtsgesellschaftskapitän and more words">Somebody on a ship.</Term>
      </Text>
    </div>,
  )
  const word = page.getByRole('button', { name: /^Donau/ })
  await expect.element(word).toBeVisible()
  const box = word.element().closest('div') as HTMLElement
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})

it('passes className, ref and other props to the word', async () => {
  const ref = vi.fn()
  render(
    <Term word="domain" ref={ref} id="word" className="font-bold">
      The end of an address.
    </Term>,
  )
  const word = page.getByRole('button', { name: 'domain' })
  await expect.element(word).toHaveAttribute('id', 'word')
  await expect.element(word).toHaveClass('font-bold', 'decoration-dotted')
  await expect.element(word).toHaveAttribute('data-slot', 'term')
  expect(ref).toHaveBeenCalledWith(word.element())
})
