/* CopyButton in a contrast theme and on paper, with the shipped stylesheet (ADR 0046). */

import { CodeBlock } from 'minerva-ui-lib/components/code-block'
import { CopyButton } from 'minerva-ui-lib/components/copy-button'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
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
  probe.style.color = name
  document.body.append(probe)
  const { color } = getComputedStyle(probe)
  probe.remove()
  return color
}

beforeEach(() => {
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
  render(
    <I18nextProvider i18n={testI18n()}>
      <CodeBlock aria-label="Public key" action={<CopyButton value="4711">Copy key</CopyButton>}>
        4711
      </CodeBlock>
      <CopyButton iconOnly aria-label="Copy number" value="4711" />
    </I18nextProvider>,
  )
})
afterEach(async () => {
  vi.restoreAllMocks()
  await emulate('', false)
})

it('has an edge, an icon and a message in the colours of a contrast theme', async () => {
  await emulate('', true)
  for (const name of ['Copy key', 'Copy number']) {
    const button = page.getByRole('button', { name })
    await expect.element(button).toBeInTheDocument()
    const { borderTopStyle, borderTopWidth, color } = getComputedStyle(button.element())
    expect([borderTopStyle, borderTopWidth]).toEqual(['solid', '1px'])
    expect(getComputedStyle(button.element().querySelector('svg') as Element).stroke).toBe(color)
  }
  await userEvent.click(page.getByRole('button', { name: 'Copy key' }))
  const message = page.getByText('Not copied. Select the text and copy it.')
  await expect.element(message).toBeVisible()
  expect(getComputedStyle(message.element()).color).toBe(system('CanvasText'))
})

it('is left out on paper with its message and its room, and the lines stay', async () => {
  await userEvent.click(page.getByRole('button', { name: 'Copy key' }))
  await expect.element(page.getByText('Not copied. Select the text and copy it.')).toBeVisible()
  await emulate('print', false)
  for (const root of document.querySelectorAll('[data-slot="copy-button"]')) expect(getComputedStyle(root).display).toBe('none')
  const lines = document.querySelector('[data-slot="code-block"]') as HTMLElement
  expect(lines.offsetHeight).toBeGreaterThan(0)
  expect(lines.parentElement?.offsetHeight).toBe(lines.offsetHeight)
})
