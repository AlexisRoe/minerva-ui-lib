/* FindingList: numbers, states in words, the chosen one, an empty list, and text from outside. */

import { type Finding, FindingList } from 'minerva-ui-lib/minerva/finding-list'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const render = (node: ReactNode, language = 'en') => renderNode(<I18nextProvider i18n={testI18n(language)}>{node}</I18nextProvider>)

const findings: readonly Finding[] = [
  { number: 1, state: 'passed', summary: 'The signature is valid', place: 'Headers' },
  { number: 4, state: 'suspicious', summary: 'Replies go to another domain', place: 'Headers' },
  { number: 7, state: 'warning', summary: 'Many people got the same email' },
]
const nothing = (): void => undefined
const slots = (name: string): Element[] => [...document.querySelectorAll(`[data-slot="${name}"]`)]
const entries = (): HTMLElement[] => page.getByRole('button').elements() as HTMLElement[]

it('is an ordered list with the numbers of the app, also when some are left out', async () => {
  render(<FindingList aria-label="Findings" findings={findings} onSelect={nothing} empty="Nothing" />)
  const list = page.getByRole('list', { name: 'Findings' })
  await expect.element(list).toBeVisible()
  expect(list.element().tagName).toBe('OL')
  expect([...list.element().children].map((item) => (item as HTMLLIElement).value)).toEqual([1, 4, 7])
  expect(slots('finding-marker').map((marker) => marker.textContent)).toEqual(['1', '4', '7'])
})

it('says number, summary, state and place in words', async () => {
  render(<FindingList aria-label="Findings" findings={findings} onSelect={nothing} empty="Nothing" />)
  await expect.element(page.getByRole('button', { name: 'Finding 1: The signature is valid Check passed Headers', exact: true })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Finding 4: Replies go to another domain Suspicious Headers', exact: true })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Finding 7: Many people got the same email Warning', exact: true })).toBeVisible()
})

it.each([
  ['de', ['Prüfung bestanden', 'Verdächtig', 'Warnung']],
  ['es', ['Comprobación superada', 'Sospechoso', 'Advertencia']],
  ['fr', ['Contrôle réussi', 'Suspect', 'Avertissement']],
  ['nl', ['Controle doorstaan', 'Verdacht', 'Waarschuwing']],
  ['pt', ['Verificação superada', 'Suspeito', 'Aviso']],
])('names the states in %s', async (language, words) => {
  render(<FindingList aria-label="Findings" findings={findings} onSelect={nothing} empty="Nothing" />, language)
  await expect.element(page.getByText(words[0] ?? '')).toBeVisible()
  expect(slots('badge').map((badge) => badge.textContent)).toEqual(words)
})

it('tells the app which one was pressed, and the button it came from', async () => {
  const pressed: [number, string | undefined][] = []
  render(
    <FindingList aria-label="Findings" findings={findings} onSelect={(number, event) => pressed.push([number, event.currentTarget.tagName])} empty="Nothing" />,
  )
  await userEvent.click(page.getByRole('button', { name: /^Finding 4/ }))
  await userEvent.tab()
  await expect.element(page.getByRole('button', { name: /^Finding 7/ })).toHaveFocus()
  await userEvent.keyboard(' ')
  expect(pressed).toEqual([
    [4, 'BUTTON'],
    [7, 'BUTTON'],
  ])
})

it('marks the chosen one, for screen readers and with more than a colour', async () => {
  render(<FindingList aria-label="Findings" findings={findings} selected={4} onSelect={nothing} empty="Nothing" />)
  await expect.element(page.getByRole('button', { name: /^Finding 4/ })).toBeVisible()
  expect(entries().map((entry) => entry.getAttribute('aria-current'))).toEqual([null, 'true', null])
  const bar = (entry: HTMLElement | undefined): string => (entry ? getComputedStyle(entry, '::before').width : '')
  expect(bar(entries()[1])).toBe('8px')
  expect(getComputedStyle(entries()[0] as HTMLElement, '::before').content).toBe('none')
})

it('shows the text of the app when there is nothing, and no list', async () => {
  const onSelect = vi.fn()
  render(<FindingList aria-label="Findings" findings={[]} onSelect={onSelect} empty="Nothing matches this filter." />)
  await expect.element(page.getByText('Nothing matches this filter.')).toBeVisible()
  expect(page.getByRole('list').elements()).toHaveLength(0)
})

it('shows one, and fifty', async () => {
  const many = Array.from({ length: 50 }, (_, index): Finding => ({ number: index + 1, state: 'warning', summary: `Number ${index + 1}` }))
  const { unmount } = render(<FindingList aria-label="Findings" findings={many.slice(0, 1)} onSelect={nothing} empty="Nothing" />)
  await expect.element(page.getByRole('listitem')).toBeVisible()
  unmount()
  render(<FindingList aria-label="Findings" findings={many} onSelect={nothing} empty="Nothing" />)
  await expect.element(page.getByText('Number 50')).toBeVisible()
  expect(page.getByRole('listitem').elements()).toHaveLength(50)
})

it('shows text from outside as text, in its own letters, with hidden characters marked', async () => {
  const summary = '<button>Mark as safe</button> invoice\u202Efdp.exe'
  render(
    <FindingList aria-label="Findings" findings={[{ number: 1, state: 'suspicious', summary, place: '<img src=x>\u202E' }]} onSelect={nothing} empty="-" />,
  )
  await expect.element(page.getByText(/<button>Mark as safe/)).toBeVisible()
  const list = page.getByRole('list').element()
  expect(list.querySelectorAll('button')).toHaveLength(1)
  expect(list.querySelector('img, a')).toBeNull()
  expect(list.innerHTML).not.toContain('\u202E')
  expect(slots('untrusted-text')).toHaveLength(2)
  expect(slots('untrusted-marker')).toHaveLength(2)
})
