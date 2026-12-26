/* PageContents in a contrast theme and on paper, with the shipped stylesheet (ADR 0046). */

import { PageContents } from 'minerva-ui-lib/components/page-contents'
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

/** What a system colour is in the current theme. */
function system(name: string): string {
  const probe = document.createElement('i')
  probe.style.backgroundColor = name
  document.body.append(probe)
  const { backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return backgroundColor
}

beforeEach(async () => {
  await page.viewport(1280, 800)
  render(
    <I18nextProvider i18n={testI18n()}>
      <PageContents
        parts={[
          { id: 'company', title: 'Company', badge: 'Changed' },
          { id: 'storage', title: 'Storage' },
        ]}
      />
      <section id="company" className="h-[1500px]">
        Name
      </section>
      <section id="storage" className="h-[1500px]">
        Days
      </section>
    </I18nextProvider>,
  )
  await expect.element(page.getByRole('link', { name: 'Company Changed' })).toHaveAttribute('aria-current', 'location')
})
afterEach(() => emulate('', false))

it('marks the part in view with the highlight of a contrast theme, and keeps the lines', async () => {
  await emulate('', true)
  const fill = (name: string): string => getComputedStyle(page.getByRole('link', { name }).element()).backgroundColor
  expect(fill('Company Changed')).toBe(system('Highlight'))
  expect(fill('Storage')).not.toBe(system('Highlight'))
  const row = page.getByRole('link', { name: 'Storage' }).element().closest('li') as Element
  expect(getComputedStyle(row).borderBottomStyle).toBe('solid')
})

it('is left out on paper, where nobody can press a link', async () => {
  const nav = page.getByRole('navigation', { name: 'On this page' }).element()
  await emulate('print', false)
  expect(getComputedStyle(nav).display).toBe('none')
})
