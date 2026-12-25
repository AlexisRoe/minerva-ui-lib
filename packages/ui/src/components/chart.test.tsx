import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { PLOT, scaleOf } from '../lib/chart.ts'
import { Bar, BarChart, type ChartDataset, type ChartDatasets, ChartFigure, LineChart, SmallMultiples, Sparkline } from './chart.tsx'

const markup = (element: ReactElement, language = 'en'): string =>
  renderToStaticMarkup(
    <I18nextProvider
      i18n={createI18n({
        languages: [language],
        fallback: language,
        language,
        onMissingKey: (_language, namespace, key) => {
          throw new Error(`Missing translation "${namespace}:${key}".`)
        },
      })}
    >
      {element}
    </I18nextProvider>,
  )
const framed = (element: ReactElement, language?: string): string =>
  markup(
    <ChartFigure title="More people report" subtitle="Emails per month">
      {element}
    </ChartFigure>,
    language,
  )

const months = ['2026-10', '2026-11', '2026-12']
const words = (html: string): string => html.replaceAll(/<[^>]*>/g, ' ').replaceAll(/\s+/g, ' ')
const attribute = (tag: string, name: string): number => Number(new RegExp(` ${name}="(-?[\\d.]+)%?"`).exec(tag)?.[1])
/** The text of each cell, row by row. */
const cells = (html: string): string[][] =>
  [...html.matchAll(/<tr.*?<\/tr>/g)].slice(1).map(([row]) => [...row.matchAll(/<td.*?>(.*?)<\/td>/g)].map(([, cell]) => cell ?? ''))

const two: ChartDatasets = [
  { name: 'This year', values: [29, 34, 36] },
  { name: 'Last year', values: [16, null, 18], earlier: true },
]

describe('the table and the drawing', () => {
  it('show the same values in a line chart', () => {
    const html = framed(<LineChart points={months} pointName="Month" datasets={[{ name: 'Reports', values: [10, 25, 40] }]} numbersOpen />)
    const table = cells(html).map(([cell]) => Number(cell))
    const lines = [...html.matchAll(/<line [^>]*stroke-linecap[^>]*>/g)].map(([tag]) => [attribute(tag, 'y1'), attribute(tag, 'y2')])
    const { max } = scaleOf([40])
    const drawn = [lines[0]?.[0], ...lines.map(([, end]) => end)].map((y) => max * (1 - (y ?? 0) / PLOT.height))
    expect(table).toEqual([10, 25, 40])
    expect(drawn).toEqual(table)
  })

  it('show the same values in a bar chart, negative ones and gaps included', () => {
    const values = [-20, null, 40]
    const html = framed(<BarChart points={months} pointName="Month" datasets={[{ name: 'Change', values }]} numbersOpen />)
    expect(cells(html).map(([cell]) => cell)).toEqual(['-20', 'no value', '40'])
    const { min, max } = scaleOf(values)
    const drawn = [...html.matchAll(/<rect data-slot="chart-bar"[^>]*>/g)].map(([tag]) => (attribute(tag, 'height') / PLOT.height) * (max - min))
    expect(drawn.map(Math.round)).toEqual([20, 40])
  })

  it('show every kind of the small drawings', () => {
    const kinds = Array.from({ length: 9 }, (_, at): ChartDataset => ({ name: `Kind ${at}`, values: [at, at + 1, at + 2] }))
    const html = framed(<SmallMultiples points={months} pointName="Month" datasets={kinds} numbersOpen />)
    expect(html.match(/type="range"/g)).toHaveLength(9)
    expect(cells(html)[2]).toEqual(kinds.map(({ values }) => String(values[2])))
  })
})

describe('more than six datasets', () => {
  const seven = Array.from({ length: 7 }, (_, at): ChartDataset => ({ name: `Team ${at}`, values: [at, at, at] }))

  it.each([
    ['LineChart', LineChart],
    ['BarChart', BarChart],
  ])('show the table and the reason in place of a %s', (_name, Chart) => {
    // @ts-expect-error A list of any length is no `ChartDatasets`.
    const html = framed(<Chart points={months} pointName="Month" datasets={seven} />)
    expect(html).not.toContain('type="range"')
    expect(html).not.toContain('chart-mark')
    expect(words(html)).toContain('A chart can show 6 datasets at most, and these are 7.')
    for (const { name } of seven) expect(words(html)).toContain(name)
    expect(cells(html)[0]).toEqual(['0', '1', '2', '3', '4', '5', '6'])
  })

  it('are a type error, as are none', () => {
    const one = { name: 'Team', values: [1] }
    const six: ChartDatasets = [one, one, one, one, one, one]
    // @ts-expect-error Seven datasets.
    const more: ChartDatasets = [one, one, one, one, one, one, one]
    // @ts-expect-error No dataset.
    const none: ChartDatasets = []
    expect([six.length, more.length, none.length]).toEqual([6, 7, 0])
  })
})

describe('odd data', () => {
  const odd: [string, (number | null)[], string | undefined][] = [
    ['no values', [], undefined],
    ['only gaps', [null, null], undefined],
    ['nothing that is a number', [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY], undefined],
    ['one value', [7], '7'],
    ['only zeros', [0, 0, 0], '0'],
    ['equal values', [5, 5, 5], '5'],
    ['negative values', [-3, -1, -2], '-2'],
    ['gaps', [3, null, 5, Number.NaN, 4], '4'],
    ['the largest numbers', [Number.MAX_VALUE, -Number.MAX_VALUE], '-1.798E308'],
    ['the smallest number', [0, Number.MIN_VALUE], '0'],
    ['more values than points', [1, 2, 3, 4], '4'],
  ]
  it.each(odd)('with %s does not break a chart', (_name, values, last) => {
    const points = months.slice(0, values.length)
    for (const html of [
      framed(<LineChart points={points} pointName="Month" datasets={[{ name: 'Reports', values }]} goal={Number.NaN} />),
      framed(<BarChart points={points} pointName="Month" datasets={[{ name: 'Reports', values }]} />),
      framed(<SmallMultiples points={points} pointName="Month" datasets={[{ name: 'Reports', values }]} />),
      markup(<Sparkline values={values} />),
    ]) {
      expect(html).not.toMatch(/NaN|Infinity|undefined/)
      if (html.includes('chart-figure')) {
        if (last === undefined) expect(words(html)).toContain('No figures yet')
        else expect(html).toMatch(new RegExp(`aria-valuetext="[^"]*: ${last.replaceAll('.', '\\.')}\\."`))
      }
    }
  })

  it('names a figure without a point instead of leaving it out', () => {
    expect(words(framed(<LineChart points={['2026-12']} pointName="Month" datasets={[{ name: 'A', values: [1, 2] }]} numbersOpen />))).toContain('Point 2')
  })

  it('keeps a bar and its mark inside the scale', () => {
    const widths = [-5, 0, 63, 100, 900, Number.NaN, Number.POSITIVE_INFINITY].map((value) =>
      attribute(/<rect data-slot="bar-value"[^>]*>/.exec(markup(<Bar value={value} />))?.[0] ?? '', 'width'),
    )
    expect(widths).toEqual([0, 0, 63, 100, 100, 0, 100])
    expect(markup(<Bar value={5} max={0} mark={50} />)).not.toMatch(/NaN|Infinity/)
    expect(markup(<Bar value={5} mark={Number.NaN} />)).not.toContain('bar-mark')
  })
})

describe('words', () => {
  it('say one point as a sentence', () => {
    expect(framed(<LineChart points={months} pointName="Month" datasets={two} />)).toContain('aria-valuetext="December 2026: This year 36, Last year 18."')
    expect(framed(<LineChart points={months} pointName="Month" datasets={[{ name: 'Hours', values: [5, 4, 3.8] }]} goal={4} />)).toContain(
      'aria-valuetext="December 2026: 3.8. The goal is 4."',
    )
  })

  it('follow the language of the page', () => {
    const html = framed(
      <LineChart
        points={['2026-11', '2026-12']}
        pointName="Monat"
        datasets={[{ name: 'Stunden', values: [1234.5, 3.8] }]}
        goal={4}
        format={{ style: 'unit', unit: 'hour', unitDisplay: 'long' }}
        numbersOpen
      />,
      'de',
    )
    expect(html).toContain('aria-valuetext="Dezember 2026: 3,8 Stunden. Das Ziel ist 4 Stunden."')
    expect(words(html)).toContain('1.234,5 Stunden')
    expect(words(html)).toContain('Zahlen anzeigen')
  })

  it('never become markup or a translation, wherever a name comes from', () => {
    const name = `<img src=x>${String.fromCodePoint(0x202e)}$t(chart.loading){{point}}`
    const html = framed(
      <>
        <LineChart
          points={[name, name]}
          pointName="Domain"
          datasets={[
            { name, values: [1, 2] },
            { name, values: [2, 3] },
          ]}
          numbersOpen
        />
        <LineChart points={[name, name]} pointName="Domain" datasets={[{ name, values: [1, 2] }]} sentence={() => name} />
      </>,
    )
    expect(html).not.toContain('<img')
    expect(html).not.toContain(String.fromCodePoint(0x202e))
    expect(html).not.toContain('Loading the chart')
    for (const part of ['[U+202E]', '$t(chart.loading)', '{{point}}']) expect(html).toContain(part)
  })

  it('explain what is missing, in place of the children', () => {
    const state = (status: 'loading' | 'empty' | 'private' | 'failed', reason?: string): string =>
      words(
        markup(
          <ChartFigure title="Reports" subtitle="Per month" status={status} reason={reason}>
            secret figures
          </ChartFigure>,
        ),
      )
    for (const status of ['loading', 'empty', 'private', 'failed'] as const) expect(state(status)).not.toContain('secret')
    expect(state('loading')).toContain('Loading the chart')
    expect(state('private')).toContain('Hidden for privacy')
    expect(state('failed')).not.toContain('Try again Try')
    expect(state('empty', 'No reports in December.')).toContain('No reports in December.')
  })

  it('must come with a chart', () => {
    expect(() => markup(<LineChart points={months} pointName="Month" datasets={two} />)).toThrow('LineChart belongs inside a ChartFigure')
  })
})

it('has no style attribute, which the CSP would block', () => {
  const html = framed(
    <>
      <LineChart points={months} pointName="Month" datasets={two} goal={30} />
      <BarChart points={months} pointName="Month" datasets={two} />
      <SmallMultiples points={months} pointName="Month" datasets={two} />
      <Bar value={50} mark={40} />
      <Sparkline values={[1, 2]} />
    </>,
  )
  expect(html).not.toContain('style=')
})
