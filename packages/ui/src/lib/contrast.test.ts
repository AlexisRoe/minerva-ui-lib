import { describe, expect, it } from 'vitest'
import exceptionsFile from '../../contrast-exceptions.json' with { type: 'json' }
import { composite, contrastRatio, parseColor, roundRatio } from './contrast.ts'
import { type ContrastException, checkContrast } from './contrast-check.ts'
import type { ContrastPair } from './tokens.ts'

const exceptions = exceptionsFile.exceptions as ContrastException[]

describe('contrast maths', () => {
  it('matches the ratios in spec 5.2', () => {
    const ratio = (a: string, b: string): number => roundRatio(contrastRatio(parseColor(a), parseColor(b)))
    expect(ratio('#898989', '#F4F4F4')).toBe(3.18)
    expect(ratio('#6B7280', '#FFFFFF')).toBe(4.83)
    expect(ratio('#242424', '#374151')).toBe(1.51)
    expect(ratio('#FFFFFF', '#875FE0')).toBe(4.43)
    expect(ratio('#000000', '#FFFFFF')).toBe(21)
  })

  it('paints translucent colours over their surface', () => {
    expect(composite(parseColor('rgba(255, 255, 255, 0.7)'), parseColor('#000000'))).toEqual({ r: 179, g: 179, b: 179, a: 1 })
  })

  it('rejects colour formats it cannot read', () => {
    expect(() => parseColor('hsl(0 0% 50%)')).toThrow()
  })
})

describe('contrast-exceptions.json', () => {
  it('is empty: every token pair passes WCAG 2.2 AA (ADR 0032)', () => {
    const report = checkContrast(exceptions)
    expect(exceptions).toEqual([])
    expect(report.problems).toEqual([])
    expect(report.allowed).toEqual([])
  })
})

describe('checkContrast', () => {
  // No token pair fails any more, so these use one that does: a hairline as the edge of a field.
  const failing: ContrastPair[] = [{ fg: 'rule', bg: 'card', min: 3, use: 'Sample' }]
  const listed: ContrastException = { id: 'C9', use: 'Sample', foreground: '#DCDCDC', background: '#FFFFFF', ratio: 1.37, status: 'provisional' }

  it('fails on a failing pair that is not listed', () => {
    expect(checkContrast([], failing).problems.join('\n')).toMatch(/Sample.*not in contrast-exceptions\.json/)
  })

  it('allows a failing pair that is listed', () => {
    const report = checkContrast([listed], failing)
    expect(report.problems).toEqual([])
    expect(report.allowed).toEqual(['C9'])
  })

  it('fails on a listed pair that now passes', () => {
    const passing: ContrastException = { ...listed, foreground: '#242424', ratio: 15.52 }
    expect(checkContrast([passing]).problems.join('\n')).toMatch(/C9 .* now passes/)
  })

  it('fails when a ratio drifts from the recorded one', () => {
    expect(checkContrast([{ ...listed, ratio: 2.9 }], failing).problems.join('\n')).toMatch(/C9 .* says 2\.9/)
  })

  it('fails on a listed pair that no token pair uses', () => {
    expect(checkContrast([listed]).problems.join('\n')).toMatch(/C9 .* matches no token pair/)
  })
})
