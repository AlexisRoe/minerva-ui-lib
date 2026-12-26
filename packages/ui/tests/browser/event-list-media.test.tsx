/* EventList in a contrast theme and on paper, with the shipped stylesheet (ADR 0046). */

import { EventList } from 'minerva-ui-lib/components/event-list'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

beforeEach(async () => {
  render(
    <I18nextProvider i18n={testI18n()}>
      <EventList
        events={[{ id: '1', at: '2026-12-23T10:44:00Z', who: 'Robin Sommer', what: 'saw a name', badge: 'Name seen' }]}
        timeZone="UTC"
        today="2026-12-23"
      />
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('listitem')).toBeVisible()
})
afterEach(() => emulate('', false))

it('keeps the lines and the edge of the badge in a contrast theme', async () => {
  await emulate('', true)
  expect(getComputedStyle(page.getByRole('listitem').element()).borderBottomStyle).toBe('solid')
  expect(getComputedStyle(page.getByText('Name seen').element()).outlineStyle).toBe('solid')
})

it('cuts no entry in two on paper, and keeps the day with its first entry', async () => {
  await emulate('print', false)
  expect(getComputedStyle(page.getByRole('listitem').element()).breakInside).toBe('avoid')
  expect(getComputedStyle(page.getByRole('heading').element()).breakAfter).toBe('avoid')
})
