import { describe, expect, it } from 'vitest'
import { checkText } from './date-field.tsx'

describe('what somebody types', () => {
  const limits = { min: '2026-10-05', max: '2026-10-30', blocked: ['2026-10-26'] }

  it.each([
    ['05.10.2026', 'de', '2026-10-05', null],
    ['10/30/2026', 'en', '2026-10-30', null],
    ['04.10.2026', 'de', null, 'early'],
    ['10/31/2026', 'en', null, 'late'],
    ['26.10.2026', 'de', null, 'blocked'],
    ['31.02.2026', 'de', null, 'impossible'],
    ['10/06/2026', 'de', null, 'format'],
    ['06.10.26', 'de', null, 'year'],
  ])('keeps to the limits: %s in %s', (text, language, day, problem) => {
    expect(checkText(text, language, limits)).toEqual({ day, problem })
  })

  it('is no mistake when it is empty', () => expect(checkText('  ', 'de', limits)).toEqual({ day: null, problem: null }))

  it('asks a function as well', () => {
    expect(checkText('26.10.2026', 'de', { blocked: (day) => day === '2026-10-26' })).toEqual({ day: null, problem: 'blocked' })
  })
})
