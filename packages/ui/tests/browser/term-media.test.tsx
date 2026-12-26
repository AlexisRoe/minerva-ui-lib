/* Term in a contrast theme and on paper, with the shipped stylesheet (ADR 0046). */

import { Term } from 'minerva-ui-lib/components/term'
import { Text } from 'minerva-ui-lib/components/text'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

const word = page.getByRole('button', { name: 'domain' })

beforeEach(async () => {
  render(
    <I18nextProvider i18n={testI18n()}>
      <Text>
        The <Term word="domain">The end of an address.</Term> stands at the end.
      </Text>
    </I18nextProvider>,
  )
  await expect.element(word).toBeVisible()
})
afterEach(async () => {
  await userEvent.unhover(document.body)
  await emulate('', false)
})

it('keeps its dotted line and an edge around the explanation in a contrast theme', async () => {
  await emulate('', true)
  expect(getComputedStyle(word.element()).textDecorationStyle).toBe('dotted')
  await userEvent.click(word)
  await expect.element(page.getByRole('dialog', { name: 'domain' })).toBeVisible()
  const { outlineStyle, outlineWidth } = getComputedStyle(page.getByRole('dialog').element())
  expect([outlineStyle, outlineWidth]).toEqual(['solid', '2px'])
})

it('is a plain word on paper, because nobody can press it there', async () => {
  await emulate('print', false)
  const { textDecorationLine, display } = getComputedStyle(word.element())
  expect(textDecorationLine).toBe('none')
  expect(display).not.toBe('none')
})
