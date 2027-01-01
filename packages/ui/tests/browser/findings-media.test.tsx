/* FindingMarker and FindingList in a contrast theme and on a touch screen, with the shipped stylesheet (ADR 0046). */

import { FindingList } from 'minerva-ui-lib/minerva/finding-list'
import { FindingMarker } from 'minerva-ui-lib/minerva/finding-marker'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

interface Emulation {
  send: ((method: 'Emulation.setEmulatedMedia', params: { features: { name: string; value: string }[] }) => Promise<unknown>) &
    ((method: 'Emulation.setTouchEmulationEnabled', params: { enabled: boolean }) => Promise<unknown>)
}
const session = (): Emulation => cdp() as unknown as Emulation
const contrast = (on: boolean): Promise<unknown> =>
  session().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: on ? 'active' : 'none' }] })
const touch = (enabled: boolean): Promise<unknown> => session().send('Emulation.setTouchEmulationEnabled', { enabled })

const marker = page.getByRole('button', { name: 'Finding 5: Urgent words', exact: true })

beforeEach(async () => {
  render(
    <I18nextProvider i18n={testI18n()}>
      <p className="p-10 font-body text-body">
        Before <FindingMarker number={5} state="suspicious" summary="Urgent words" onClick={() => undefined} /> after
      </p>
      <FindingList
        aria-label="Findings"
        selected={2}
        findings={[
          { number: 1, state: 'passed', summary: 'One' },
          { number: 2, state: 'warning', summary: 'Two' },
        ]}
        onSelect={() => undefined}
        empty="Nothing"
      />
    </I18nextProvider>,
  )
  await expect.element(marker).toBeVisible()
})
afterEach(async () => {
  await contrast(false)
  await touch(false)
})

it('keeps the edge of the marker and the word of the state in a contrast theme', async () => {
  await contrast(true)
  expect(getComputedStyle(marker.element()).outlineStyle).toBe('solid')
  await expect.element(page.getByText('Check passed')).toBeVisible()
  await expect.element(page.getByText('Warning')).toBeVisible()
})

it('gives the chosen one the highlight of a contrast theme', async () => {
  await contrast(true)
  const [other, chosen] = ['One', 'Two'].map((name) => getComputedStyle(page.getByRole('button', { name: new RegExp(name) }).element()).backgroundColor)
  expect(chosen).not.toBe(other)
})

it('can be pressed on 44 pixels on a touch screen, and moves nothing for it', async () => {
  const before = marker.element().getBoundingClientRect()
  const line = marker.element().parentElement?.getBoundingClientRect().height
  await touch(true)
  await expect.poll(() => matchMedia('(pointer: coarse)').matches).toBe(true)
  const { left, top, width, height } = marker.element().getBoundingClientRect()
  expect([left, top, width, height]).toEqual([before.left, before.top, 24, 24])
  expect(marker.element().parentElement?.getBoundingClientRect().height).toBe(line)
  const middle = { x: left + width / 2, y: top + height / 2 }
  for (const [x, y] of [
    [-21, 0],
    [21, 0],
    [0, -21],
    [0, 21],
  ] as const) {
    expect(document.elementFromPoint(middle.x + x, middle.y + y)).toBe(marker.element())
  }
  for (const entry of page.getByRole('list').getByRole('button').elements()) expect(entry.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
})
