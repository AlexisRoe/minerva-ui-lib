import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { type Landmark, MetricsBar, MetricsComparison, MetricsList } from './metrics-bar.tsx'

const landmarks: readonly Landmark[] = [
  { name: 'A village', shortName: 'Village', value: 1_000 },
  { name: 'A town', shortName: 'Town', value: 20_000 },
  { name: 'The whole world', shortName: 'World', value: 8_000_000_000 },
]
const markup = (element: ReactElement, language = 'en'): string =>
  renderToStaticMarkup(<I18nextProvider i18n={createI18n({ languages: [language], fallback: language, language })}>{element}</I18nextProvider>)
/** The text of each row. */
const rows = (html: string): string[] =>
  [...html.matchAll(/<li[ >].*?<\/li>/g)].map(([row]) =>
    row
      .replaceAll(/<[^>]*>/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim(),
  )

const forms = [
  ['MetricsBar', MetricsBar],
  ['MetricsList', MetricsList],
  ['MetricsComparison', MetricsComparison],
] as const

describe.each(forms)('%s', (_name, Form) => {
  it('has no style attribute, also with broken figures', () => {
    for (const value of [84_000, 0, -3, Number.NaN]) {
      expect(markup(<Form value={value} label="You" landmarks={[...landmarks, { name: 'Broken', value: Number.NaN }]} />)).not.toMatch(/\sstyle=/)
    }
  })

  it('has every landmark and the value once, in order', () => {
    const found = rows(markup(<Form value={84_000} label="You" landmarks={landmarks} />)).map((row) => row.replace(':', ''))
    expect(found).toEqual(['A village 1,000', 'A town 20,000', 'You 84,000', 'The whole world 8,000,000,000'])
  })

  it('writes figures in the language of the page', () => {
    const html = markup(<Form value={1234.5} label="Du" landmarks={landmarks} format={{ style: 'unit', unit: 'kilometer' }} />, 'de')
    expect(rows(html)).toContainEqual(expect.stringMatching(/^Du:? 1\.234,5 km$/))
  })

  it('says that there is no value, and keeps the name', () => {
    const html = markup(<Form value={Number.NaN} label="You" landmarks={[{ name: 'Broken', value: Number.POSITIVE_INFINITY }]} />)
    expect(rows(html).map((row) => row.replace(':', ''))).toEqual(['Broken no value', 'You no value'])
    expect(html).not.toMatch(/NaN|Infinity/)
  })

  it('works without landmarks', () => {
    expect(rows(markup(<Form value={0} label="You" landmarks={[]} />))).toHaveLength(1)
  })
})

describe.each([
  ['MetricsBar', MetricsBar],
  ['MetricsComparison', MetricsComparison],
] as const)('%s with a log scale', (_name, Form) => {
  it('explains the scale, and only then', () => {
    const words = 'Each step is ten times the one before.'
    expect(markup(<Form value={84_000} label="You" landmarks={landmarks} scale="log" />)).toContain(words)
    expect(markup(<Form value={84_000} label="You" landmarks={landmarks} />)).not.toContain(words)
  })

  it.each([0, -1])('refuses the value %d and names it', (value) => {
    expect(() => markup(<Form value={value} label="You" landmarks={landmarks} scale="log" />)).toThrow(
      `"You" is ${value}, but a log scale has only values above zero.`,
    )
  })
})

it('fills the line up to the value', () => {
  const width = (value: number, given: readonly Landmark[]): string | undefined =>
    /data-slot="metrics-bar-fill"[^>]* width="([^"]*)"/.exec(markup(<MetricsBar value={value} label="You" landmarks={given} />))?.[1]
  expect(width(40, [{ name: 'All', value: 80 }])).toBe('50%')
  expect(
    width(0, [
      { name: 'Cold', value: -20 },
      { name: 'Warm', value: 20 },
    ]),
  ).toBe('50%')
  expect(width(Number.NaN, [{ name: 'All', value: 80 }])).toBeUndefined()
})

it('uses the longer words in the list only', () => {
  const html = markup(<MetricsComparison value={84_000} label="You" rowLabel="You stand out among" landmarks={landmarks} />)
  expect(rows(html)).toContain('You stand out among 84,000')
  expect(html).toContain('>You:<')
})
