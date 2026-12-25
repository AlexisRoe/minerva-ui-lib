import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { Insight, Insights } from './insights.tsx'

const markup = (element: ReactElement): string =>
  renderToStaticMarkup(
    <I18nextProvider
      i18n={createI18n({
        languages: ['en'],
        fallback: 'en',
        language: 'en',
        onMissingKey: (_language, namespace, key) => {
          throw new Error(`Missing translation "${namespace}:${key}".`)
        },
      })}
    >
      {element}
    </I18nextProvider>,
  )

const withTrend = (trend: readonly (number | null)[]): string =>
  markup(<Insight title="Reported emails" description="By all teams" value="912" trend={trend} trendLabel="Rising since March" />)
const lines = (html: string): string[] => html.match(/<line /g) ?? []
const heights = (html: string): Set<string | undefined> => new Set([...html.matchAll(/ y[12]="([^"]*)"/g)].map(([, y]) => y))

describe('the trend', () => {
  it('is drawn for the eyes, and read in words after the figure', () => {
    const html = withTrend([58, 61, 101])
    expect(html).toMatch(/<svg[^>]*data-slot="sparkline"[^>]*aria-hidden="true"/)
    expect(lines(html)).toHaveLength(2)
    expect(
      html
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    ).toBe('Reported emails By all teams 912 Rising since March')
  })

  it('keeps the colour of the text, up and down', () => {
    for (const trend of [
      [1, 9],
      [9, 1],
    ])
      expect(withTrend(trend).match(/(?<=class=")stroke-[\w-]+/g)).toEqual(['stroke-foreground'])
  })

  it.each([
    ['zeros', [0, 0, 0]],
    ['equal figures', [21, 21, 21]],
  ])('is a level line for %s', (_name, trend) => {
    const html = withTrend(trend)
    expect(lines(html)).toHaveLength(2)
    expect(heights(html).size).toBe(1)
    expect(html).toContain('sparkline-end')
  })

  it('is only the square for one figure', () => {
    const html = withTrend([21])
    expect(lines(html)).toHaveLength(0)
    expect(html).toContain('sparkline-end')
    expect(html).toContain('Rising since March')
  })

  it('leaves a gap for a figure that is missing or broken', () => {
    const html = withTrend([4, Number.NaN, 6, 7, null, Number.POSITIVE_INFINITY, 8])
    expect(html).not.toMatch(/NaN|Infinity/)
    expect(html).toContain('sparkline-end')
  })

  it.each([
    ['no figures', []],
    ['only broken ones', [Number.NaN, null, Number.POSITIVE_INFINITY]],
  ])('is left out with its words when there are %s', (_name, trend) => {
    const html = withTrend(trend)
    expect(html).toContain('912')
    expect(html).not.toContain('<svg')
    expect(html).not.toContain('Rising since March')
  })
})

describe('the card', () => {
  it('has the heading level that the page needs', () => {
    expect(markup(<Insight title="Waiting" description="Now" value="21" />)).toMatch(/<h2[^>]*>Waiting<\/h2>/)
    expect(markup(<Insight title="Waiting" description="Now" value="21" level={3} />)).toMatch(/<h3[^>]*>Waiting<\/h3>/)
  })

  it('says that the figure is loading, and shows no figure and no line', () => {
    const html = markup(<Insight title="Waiting" description="Now" loading value="21" trend={[1, 2]} trendLabel="Rising" />)
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('Loading the figure')
    expect(html).toContain('data-slot="skeleton"')
    expect(html).not.toMatch(/21|Rising|<svg/)
  })

  it('needs no `style` attribute, which the CSP would block', () => {
    expect(
      markup(
        <Insights>
          <Insight title="Waiting" description="Now" value="21" trend={[1, 2]} trendLabel="Rising" />
        </Insights>,
      ),
    ).not.toContain('style=')
  })
})

/* The type checker is the test here: `pnpm typecheck` reads this file. */
it('takes a trend only with its words, and leaves out the figure only while it loads', () => {
  const data = undefined as { total: string; months: number[] } | undefined
  const cards = [
    // @ts-expect-error -- a trend without words
    <Insight key="1" title="Waiting" description="Now" value="21" trend={[1, 2]} />,
    // @ts-expect-error -- words that may be missing
    <Insight key="2" title="Waiting" description="Now" value="21" trend={[1, 2]} trendLabel={undefined} />,
    // @ts-expect-error -- no figure
    <Insight key="3" title="Waiting" description="Now" />,
    <Insight key="4" title="Waiting" description="Now" loading />,
    <Insight key="5" title="Waiting" description="Now" loading={!data} value={data?.total ?? ''} trend={data?.months} trendLabel="Rising" />,
  ]
  expect(cards).toHaveLength(5)
})
