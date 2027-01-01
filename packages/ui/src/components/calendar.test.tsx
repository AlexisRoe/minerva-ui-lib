import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { Calendar } from './calendar.tsx'

/* What a person sees, without a browser. Choosing and the keyboard are tested in the stories. */

function render(element: ReactElement, language = 'en'): string {
  const i18n = createI18n({
    languages: [language],
    fallback: language,
    language,
    onMissingKey: (_language, namespace, key) => {
      throw new Error(`Missing translation "${namespace}:${key}".`)
    },
  })
  return renderToStaticMarkup(<I18nextProvider i18n={i18n}>{element}</I18nextProvider>)
}
/** The names of the day buttons. */
const days = (html: string): string[] => [...html.matchAll(/<button(?=[^>]*data-slot="calendar-day")[^>]*aria-label="([^"]*)"/g)].map(([, name]) => name ?? '')
const headings = (html: string): string[] => [...html.matchAll(/<th [^>]*>([^<]*)</g)].map(([, name]) => name ?? '')
/** The names of the days whose button has this attribute. */
const having = (html: string, attribute: string): string[] =>
  days(
    [...html.matchAll(/<button[^>]*>/g)]
      .map(([tag]) => tag)
      .filter((tag) => tag.includes(attribute))
      .join(''),
  )

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe.each(['Europe/Berlin', 'America/New_York', 'Pacific/Auckland'])('Calendar in %s', (zone) => {
  // The clocks change in these months.
  it.each([
    ['2026-03-29', 31],
    ['2026-04-05', 30],
    ['2026-09-27', 30],
    ['2026-10-25', 31],
    ['2026-11-01', 30],
    ['2024-02-29', 29],
  ])('shows every day once and marks %s', (value, length) => {
    vi.stubEnv('TZ', zone)
    const html = render(<Calendar value={value} today="2026-01-01" />)
    expect(days(html)).toHaveLength(length)
    expect(new Set(days(html)).size).toBe(length)
    expect(having(html, 'aria-pressed="true"')).toEqual([
      new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`)),
    ])
  })

  it('knows today', () => {
    vi.stubEnv('TZ', zone)
    vi.useFakeTimers({ now: new Date('2026-10-01T11:30:00Z') })
    const day = zone === 'Pacific/Auckland' ? 'Friday, October 2, 2026' : 'Thursday, October 1, 2026'
    expect(days(render(<Calendar />)).filter((name) => name.includes('today'))).toEqual([`${day}, today`])
  })
})

describe('Calendar', () => {
  it('follows the language: names and the first day of the week', () => {
    const german = render(<Calendar defaultMonth="2026-10" today="2026-10-01" />, 'de')
    expect(headings(german)).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'])
    expect(german).toContain('Oktober 2026')
    expect(german).toContain('lang="de"')
    expect(days(german)[0]).toBe('Donnerstag, 1. Oktober 2026, heute')
    // For Portugal, Intl has only the long names, which are too wide for a column.
    for (const language of ['pt', 'pt-PT'])
      expect(headings(render(<Calendar defaultMonth="2026-10" />, language))).toEqual(['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'])
    const english = render(<Calendar defaultMonth="2026-10" today="2026-10-01" />)
    expect(headings(english)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    expect(headings(render(<Calendar weekStartsOn={1} />))[0]).toBe('Mon')
    expect(headings(render(<Calendar weekStartsOn={7} />))[0]).toBe('Sun')
  })

  it('switches off what may not be chosen', () => {
    const html = render(<Calendar defaultMonth="2026-10" today="2026-10-01" min="2026-10-05" max="2026-10-09" blocked={['2026-10-07']} />)
    expect(days(html)).toHaveLength(31)
    expect(having(html, 'disabled=""')).toHaveLength(31 - 4)
    expect(having(html, 'disabled=""')).toContain('Wednesday, October 7, 2026')
  })

  it('names the ends of a period and the days between', () => {
    const html = render(<Calendar mode="range" value={{ start: '2026-10-09', end: '2026-10-11' }} today="2026-10-01" />)
    expect(having(html, 'aria-pressed="true"')).toEqual([
      'Friday, October 9, 2026, first day',
      'Saturday, October 10, 2026, in the period',
      'Sunday, October 11, 2026, last day',
    ])
  })

  it('starts a period with one day', () => {
    const html = render(<Calendar mode="range" value={{ start: '2026-10-09', end: null }} today="2026-10-01" />)
    expect(having(html, 'aria-pressed="true"')).toEqual(['Friday, October 9, 2026, first day'])
  })

  it('shows several days, and several months', () => {
    const html = render(<Calendar mode="multiple" value={['2026-10-09', '2026-11-03']} months={2} today="2026-10-01" />)
    expect(having(html, 'aria-pressed="true"')).toHaveLength(2)
    expect(days(html)).toHaveLength(61)
  })

  it('writes no style and no class of the package', () => {
    const html = render(<Calendar mode="range" value={{ start: '2026-10-09', end: '2026-10-11' }} today="2026-10-10" min="2026-10-02" />)
    expect(html).not.toContain('style=')
    expect(html).not.toContain('<style')
    expect(html).not.toContain('rdp')
  })

  it('reports a value that is no day, and shows none', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const html = render(<Calendar value="2026-02-31" today="2026-10-01" />)
    expect(having(html, 'aria-pressed="true"')).toEqual([])
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"2026-02-31"'))
    error.mockRestore()
  })
})
