/* ActionBar in a contrast theme and on paper, with the shipped stylesheet (ADR 0046). */

import { ActionBar, ActionBarActions, ActionBarDescription, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
import { Button } from 'minerva-ui-lib/components/button'
import { createRef } from 'react'
import { afterEach, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

async function show(open = true): Promise<HTMLElement> {
  render(
    <ActionBar aria-label="Unsaved changes" open={open} finalFocus={createRef<HTMLElement>()}>
      <ActionBarMessage>2 changes are not saved</ActionBarMessage>
      <ActionBarDescription>Help address, Summary by email</ActionBarDescription>
      <ActionBarActions>
        <Button>Save changes</Button>
      </ActionBarActions>
    </ActionBar>,
  )
  await expect.element(page.getByRole('status')).toBeInTheDocument()
  return document.querySelector('[data-slot="action-bar"]') as HTMLElement
}

afterEach(() => emulate('', false))

it('has a heavy edge in a contrast theme, where its shadow is gone', async () => {
  await emulate('', true)
  const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(await show())
  expect([outlineStyle, outlineWidth, boxShadow]).toEqual(['solid', '2px', 'none'])
})

it('says on paper what is not saved, after the content and without its buttons', async () => {
  await page.viewport(1280, 800)
  const bar = await show()
  expect(getComputedStyle(bar).position).toBe('sticky')
  await emulate('print', false)
  expect(getComputedStyle(bar).position).toBe('static')
  expect(getComputedStyle(bar).breakInside).toBe('avoid')
  await expect.element(page.getByText('2 changes are not saved').first()).toBeVisible()
  const description = page.getByText('Help address, Summary by email')
  await expect.element(description).toBeVisible()
  // Under the message, not in the place of the actions.
  const message = document.querySelector('[data-slot="action-bar-message"]') as Element
  expect(description.element().getBoundingClientRect().left).toBe(message.getBoundingClientRect().left)
  expect(getComputedStyle(document.querySelector('[data-slot="action-bar-actions"]') as Element).display).toBe('none')
})

it('leaves nothing on paper while there is nothing to decide', async () => {
  const bar = await show(false)
  await emulate('print', false)
  expect(getComputedStyle(bar).display).toBe('none')
})
