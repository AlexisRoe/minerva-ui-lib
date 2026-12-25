import { describe, expect, it } from 'vitest'
import { axisLabels, finite, looksOf, NAME_HEIGHT, namePlaces, PLOT, plainName, pointName, scaleOf, spread, ticksOf } from './chart.ts'

describe('the colours of the datasets', () => {
  it('come in a fixed order, and never twice', () => {
    expect(looksOf([{}, {}, {}, {}, {}, {}])).toEqual(['first', 'info', 'suspicious', 'success', 'error', 'warning'])
  })
  it('leave an earlier period grey, without using up a colour', () => {
    expect(looksOf([{ earlier: true }, {}, {}])).toEqual(['earlier', 'first', 'info'])
  })
  it('follow the state, and give the others what is left', () => {
    expect(looksOf([{}, { state: 'error' }, { state: 'info' }, {}])).toEqual(['first', 'error', 'info', 'suspicious'])
    expect(looksOf([{ state: 'error' }, { state: 'error' }])).toEqual(['error', 'first'])
  })
})

describe('the scale', () => {
  it('starts at zero and ends at a round figure whose half is round', () => {
    const scale = scaleOf([18, 36])
    expect([scale.min, scale.max]).toEqual([0, 40])
    expect(scale.share(36)).toBeCloseTo(0.9)
    expect(ticksOf(scale, true)).toEqual([40, 20])
  })
  it.each([
    [0.3, 0.4],
    [0.6000000000000001, 0.6],
    [1, 1],
    [9.5, 10],
    [11, 12],
    [23, 30],
    [101, 120],
    [5e-324, 5e-324],
  ])('rounds %d up to %d', (value, max) => {
    expect(scaleOf([value]).max).toBeCloseTo(max)
  })
  it('survives no values, only zeros and only gaps', () => {
    for (const values of [[], [0, 0], [null]]) {
      const scale = scaleOf(values)
      expect([scale.min, scale.max, scale.share(0)]).toEqual([0, 0, 0])
      expect(ticksOf(scale, true)).toEqual([])
    }
  })
  it('makes room below zero for negative figures', () => {
    const scale = scaleOf([-5, 10])
    expect([scale.min, scale.max]).toEqual([-6, 10])
    expect(scale.share(-6)).toBe(0)
    expect(scale.share(0)).toBeCloseTo(0.375)
    expect(ticksOf(scale, true)).toEqual([10, -6])
    expect(scaleOf([-3, -1]).max).toBe(0)
  })
  it('holds the largest figures there are', () => {
    const { MAX_VALUE } = Number
    const scale = scaleOf([-MAX_VALUE, MAX_VALUE])
    expect([-MAX_VALUE, 0, MAX_VALUE].map(scale.share)).toEqual([0, 0.5, 1])
  })
  it('leaves out half an email, and labels that would touch the line of zero', () => {
    expect(ticksOf(scaleOf([1]), true)).toEqual([1])
    expect(ticksOf(scaleOf([1]), false)).toEqual([1, 0.5])
    expect(ticksOf(scaleOf([-1, 100]), true)).toEqual([100])
  })
  it('treats what is not a finite number as a gap', () => {
    expect([1, 0, Number.NaN, Number.POSITIVE_INFINITY, null, undefined, '7'].map(finite)).toEqual([1, 0, null, null, null, null, null])
  })
})

describe('labels and names', () => {
  it.each([1, 2, 5, 6, 7, 12, 13, 52, 365])('gives %d points labels that never overlap or leave the drawing', (count) => {
    const labels = axisLabels(count, 6)
    expect(labels.length).toBeLessThanOrEqual(6)
    expect(labels.at(-1)?.at).toBe(count - 1)
    labels.forEach(({ start, width }, index) => {
      expect(start).toBeGreaterThanOrEqual(0)
      expect(start + width).toBeLessThanOrEqual(100.01)
      const next = labels[index + 1]
      if (next) expect(start + width).toBeLessThanOrEqual(next.start + 0.02)
    })
  })

  it.each([[[0, 0, 0, 0, 0, 0]], [[200, 200, 200, 200, 200, 200]], [[10, 180, 12, 14, 185, 100]]])(
    'moves the names at %j apart, in their order and inside the drawing',
    (places) => {
      const found = spread(places, 190)
      const sorted = [...found].sort((a, b) => a - b)
      sorted.forEach((place, index) => {
        if (index > 0) expect(place - (sorted[index - 1] ?? 0)).toBeGreaterThanOrEqual(NAME_HEIGHT)
      })
      expect(sorted.at(-1)).toBeLessThanOrEqual(190)
      expect(sorted[0]).toBeGreaterThanOrEqual(-PLOT.above)
    },
  )

  it('never lets two names cover each other or leave the drawing, wherever the lines end', () => {
    const steps = Array.from({ length: 11 }, (_, step) => step * 20)
    for (const a of steps) {
      for (const b of steps) {
        for (const c of steps) {
          const [one = 0, two = 0] = namePlaces([[c, a], [b]])
          expect(Math.abs(one - two), `${c} ${a} ${b}`).toBeGreaterThanOrEqual(NAME_HEIGHT)
          for (const place of [one, two]) {
            expect(place).toBeGreaterThanOrEqual(-PLOT.above)
            expect(place + NAME_HEIGHT).toBeLessThanOrEqual(PLOT.height)
          }
        }
      }
    }
  })
  it('puts one name on the free side of its line', () => {
    expect(namePlaces([[100, 80]])).toEqual([50])
    expect(namePlaces([[80, 100]])).toEqual([108])
    expect(namePlaces([[150, 199]])).toEqual([120])
    expect(namePlaces([[]])).toEqual([170])
  })

  it('writes months and days in the language of the page', () => {
    expect(pointName('2026-12', 'en')).toEqual({ long: 'December 2026', short: 'Dec' })
    expect(pointName('2026-12-05', 'de')).toEqual({ long: '5. Dezember 2026', short: '5. Dez.' })
  })
  it.each(['2026-13', '2026-02-30', 'Sales', '', '2026-Q1'])('leaves %j as it is', (point) => {
    expect(pointName(point, 'en')).toEqual({ long: point, short: point })
  })

  it('makes a hostile name harmless inside a sentence', () => {
    expect(plainName('False invoice')).toBe('False invoice')
    const override = String.fromCodePoint(0x202e)
    expect(plainName(`bill${override}fdp`)).toBe(['bill', '[U+202E]', 'fdp'].join(''))
    const [start, hebrew, end] = [String.fromCodePoint(0x2068), 'אבג', String.fromCodePoint(0x2069)]
    expect(plainName(hebrew)).toBe(start + hebrew + end)
    expect(plainName('x'.repeat(500))).toBe(`${'x'.repeat(80)}…`)
    expect(plainName(undefined)).toBe('')
  })
})
