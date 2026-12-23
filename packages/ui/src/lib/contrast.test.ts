import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import exceptionsFile from '../../contrast-exceptions.json' with { type: 'json' }
import { composite, contrastRatio, parseColor, roundRatio } from './contrast.ts'
import { type ContrastException, checkContrast } from './contrast-check.ts'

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
  it('lets exactly the listed exceptions fail: those of the phase 1 gate without C2, C3 and C4, which the owner resolved, and C8 added by the owner (ADR 0024)', () => {
    const report = checkContrast(exceptions)
    expect(report.problems).toEqual([])
    expect(report.allowed).toEqual(['C1', 'C5', 'C6', 'C7', 'C8'])
  })

  it('fails on a failing pair that is not listed', () => {
    const report = checkContrast(exceptions.filter((e) => e.id !== 'C7'))
    expect(report.problems.join('\n')).toMatch(/Night focus ring on Midnight.*not in contrast-exceptions\.json/)
  })

  it('fails on a listed pair that now passes', () => {
    const passing: ContrastException = { id: 'C9', use: 'test', foreground: '#242424', background: '#FFFFFF', ratio: 15.52, status: 'provisional' }
    expect(checkContrast([...exceptions, passing]).problems.join('\n')).toMatch(/C9 .* now passes/)
  })

  it('fails when a ratio drifts from the recorded one', () => {
    const drifted = exceptions.map((e) => (e.id === 'C5' ? { ...e, ratio: 2.9 } : e))
    expect(checkContrast(drifted).problems.join('\n')).toMatch(/C5 .* says 2\.9/)
  })

  it('marks every entry provisional (spec 5.2)', () => {
    const raw = readFileSync(new URL('../../contrast-exceptions.json', import.meta.url), 'utf8')
    expect(JSON.parse(raw).exceptions.every((e: ContrastException) => e.status === 'provisional')).toBe(true)
  })
})
