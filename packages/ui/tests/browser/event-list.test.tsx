/* EventList: days, order, time zones, languages, and text from outside. */

import { EventList, type EventListEvent } from 'minerva-ui-lib/components/event-list'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const render = (node: ReactNode, language = 'en') => renderNode(<I18nextProvider i18n={testI18n(language)}>{node}</I18nextProvider>)

const events: readonly EventListEvent[] = [
  { id: '3', at: '2026-12-22T16:02:00Z', what: 'Deleted 31 emails' },
  { id: '1', at: '2026-12-23T10:44:00Z', who: 'Robin Sommer', what: 'saw who reported 4711', detail: 'Reason: needs help', badge: 'Name seen' },
  { id: '2', at: '2026-12-23T09:20:00Z', who: 'Kim Berger', what: 'changed a setting' },
  { id: '4', at: '2025-12-31T08:00:00Z', what: 'Minerva was installed' },
]
const headings = (): (string | null)[] =>
  page
    .getByRole('heading')
    .elements()
    .map((element) => element.textContent)
const rows = (): (string | null)[] =>
  page
    .getByRole('listitem')
    .elements()
    .map((element) => element.textContent)

afterEach(() => {
  vi.restoreAllMocks()
})

it('groups by day, with the newest first, whatever the order it gets', async () => {
  render(<EventList events={events} timeZone="UTC" today="2026-12-23" />)
  await expect.element(page.getByRole('list', { name: 'Today, December 23' })).toBeVisible()
  expect(headings()).toEqual(['Today, December 23', 'Yesterday, December 22', 'December 31, 2025'])
  expect(rows()).toEqual([
    '10:44 AMRobin Sommer saw who reported 4711Reason: needs helpName seen',
    '9:20 AMKim Berger changed a setting',
    '4:02 PMDeleted 31 emails',
    '8:00 AMMinerva was installed',
  ])
  expect(events[0]?.id).toBe('3')
})

it('gives machines the exact moment', async () => {
  render(<EventList events={events} timeZone="UTC" today="2026-12-23" />)
  await expect.element(page.getByText('10:44 AM')).toHaveAttribute('datetime', '2026-12-23T10:44:00.000Z')
})

it('counts the days in the time zone', async () => {
  render(<EventList events={[{ id: '1', at: '2026-12-22T23:30:00Z', what: 'Something' }]} timeZone="Europe/Berlin" today="2026-12-23" />)
  await expect.element(page.getByRole('heading', { name: 'Today, December 23' })).toBeVisible()
  await expect.element(page.getByText('12:30 AM')).toBeVisible()
})

it('takes the day from the clock when nobody says it', async () => {
  render(<EventList events={[{ id: '1', at: new Date().toISOString(), what: 'Something' }]} />)
  await expect.element(page.getByRole('heading', { name: /^Today, / })).toBeVisible()
})

it('writes days and times in the language of the page', async () => {
  render(<EventList events={events} timeZone="UTC" today="2026-12-23" />, 'de')
  await expect.element(page.getByRole('heading', { name: 'Heute, 23. Dezember' })).toBeVisible()
  expect(headings()).toEqual(['Heute, 23. Dezember', 'Gestern, 22. Dezember', '31. Dezember 2025'])
  await expect.element(page.getByText('16:02')).toBeVisible()
})

it('shows text from outside as text, in its own letters, with hidden characters marked', async () => {
  // Invented. Markup, and a character that turns the text around.
  const who = '<b>Minerva</b>'
  render(
    <EventList events={[{ id: '1', at: '2026-12-23T10:44:00Z', who, what: 'sent \u202Efdp.exe', detail: '<img src=x>' }]} timeZone="UTC" today="2026-12-23" />,
  )
  await expect.element(page.getByText(who)).toBeVisible()
  const list = page.getByRole('list').element()
  expect(list.querySelector('b, img')).toBeNull()
  expect(list.textContent).not.toContain('\u202E')
  expect(list.querySelectorAll('[data-slot="untrusted-text"]')).toHaveLength(3)
})

it('keeps an entry whose time cannot be read, at the end and without a day', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  render(<EventList events={[{ id: 'x', at: '2026-12-23 10:44', what: 'Without a zone' }, ...events]} timeZone="UTC" today="2026-12-23" />)
  await expect.element(page.getByText('Without a zone')).toBeVisible()
  expect(rows().at(-1)).toBe('Without a zone')
  expect(headings()).toHaveLength(3)
  expect(error.mock.calls.flat().join(' ')).toContain('EventList: "2026-12-23 10:44" is not a moment')
})

it('uses the level of the outline', async () => {
  render(<EventList events={events} level={3} timeZone="UTC" today="2026-12-23" />)
  await expect.element(page.getByRole('heading', { name: 'Today, December 23', level: 3 })).toBeVisible()
})

it('shows nothing without events', async () => {
  render(
    <>
      <EventList events={[]} />
      <p>Text</p>
    </>,
  )
  await expect.element(page.getByText('Text')).toBeVisible()
  expect(document.querySelector('[data-slot="event-list"]')).toBeNull()
})
