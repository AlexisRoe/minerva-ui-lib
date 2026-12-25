/* CompareCard in a contrast theme and on paper: the emphasis must survive without its colours. */

import { CompareCard } from 'minerva-ui-lib/security'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

/** The styles of the card, of the plain part and of the one that counts. */
async function show(): Promise<[CSSStyleDeclaration, CSSStyleDeclaration, CSSStyleDeclaration]> {
  render(
    <I18nextProvider i18n={testI18n()}>
      <CompareCard
        title="The copy"
        value="service@northwind.parcels.example"
        parts={[
          { label: 'Can be anything', text: 'service@northwind.' },
          { label: 'The domain', text: 'parcels.example', emphasis: true },
        ]}
      />
    </I18nextProvider>,
  )
  const card = page.getByRole('region', { name: 'The copy' })
  await expect.element(card).toBeInTheDocument()
  const parts = [...card.element().querySelectorAll('dd')].map((text) => text.parentElement as HTMLElement)
  return [card.element(), ...parts].map((element) => getComputedStyle(element)) as [CSSStyleDeclaration, CSSStyleDeclaration, CSSStyleDeclaration]
}

it('keeps its edge and both lines in a contrast theme, the emphasis thicker', async () => {
  await emulate('', true)
  const [card, plain, emphasised] = await show()
  expect([card.outlineStyle, card.outlineWidth]).toEqual(['solid', '1px'])
  expect([plain.borderTopStyle, plain.borderTopWidth]).toEqual(['solid', '2px'])
  expect([emphasised.borderTopStyle, emphasised.borderTopWidth]).toEqual(['solid', '4px'])
  // A line in the colour of the background would be gone.
  for (const { borderTopColor } of [plain, emphasised]) expect(borderTopColor).not.toBe(card.backgroundColor)
})

it('prints black on white from the dark ground, in one piece, with both lines', async () => {
  document.documentElement.dataset.ground = 'night'
  const [card, plain, emphasised] = await show()
  expect(emphasised.borderTopColor).toBe('rgb(255, 255, 255)')
  await emulate('print', false)
  expect([card.backgroundColor, card.color, card.breakInside]).toEqual(['rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'avoid'])
  expect([emphasised.borderTopColor, emphasised.borderTopWidth]).toEqual(['rgb(0, 0, 0)', '4px'])
  expect(plain.borderTopWidth).toBe('2px')
})
