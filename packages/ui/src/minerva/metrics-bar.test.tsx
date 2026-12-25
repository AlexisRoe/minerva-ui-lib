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

it.each([
  ['above zero, from the start', 40, [80], '0%', '50%'],
  ['above zero, from zero', 10, [-20, 20], '50%', '25%'],
  ['below zero, from zero to the left', -10, [-20, 20], '25%', '25%'],
  ['below zero only, from the end', -10, [-20], '50%', '50%'],
  ['at zero, nothing', 0, [-20, 20], '50%', '0%'],
] as const)('fills the line between zero and the value: %s', (_name, value, given, start, width) => {
  const html = markup(<MetricsBar value={value} label="You" landmarks={given.map((figure) => ({ name: `${figure}`, value: figure }))} />)
  const [fill = ''] = /<rect data-slot="metrics-bar-fill"[^>]*>/.exec(html) ?? []
  expect([/ x="([^"]*)"/.exec(fill)?.[1], / width="([^"]*)"/.exec(fill)?.[1]]).toEqual([start, width])
})

it('fills nothing without a value', () => {
  expect(markup(<MetricsBar value={Number.NaN} label="You" landmarks={[{ name: 'All', value: 80 }]} />)).not.toContain('metrics-bar-fill')
})

it('shows the steps of a log scale, also without a value, and none on a linear one', () => {
  const steps = (html: string): number => html.split('data-slot="metrics-bar-step"').length - 1
  expect(steps(markup(<MetricsBar value={84_000} label="You" landmarks={landmarks} scale="log" />))).toBe(9)
  expect(steps(markup(<MetricsBar value={Number.NaN} label="You" landmarks={landmarks} scale="log" />))).toBe(9)
  expect(steps(markup(<MetricsBar value={84_000} label="You" landmarks={landmarks} />))).toBe(0)
})

it('uses the longer words in the list only', () => {
  const html = markup(<MetricsComparison value={84_000} label="You" rowLabel="You stand out among" landmarks={landmarks} />)
  expect(rows(html)).toContain('You stand out among 84,000')
  expect(html).toContain('>You:<')
})
