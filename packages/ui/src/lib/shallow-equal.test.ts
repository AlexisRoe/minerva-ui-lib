import { describe, expect, it } from 'vitest'
import { shallowEqual } from './shallow-equal.ts'

describe('shallowEqual', () => {
  it('accepts the same object, and one with the same values', () => {
    const a = { name: 'Ada', age: 30 }
    expect(shallowEqual(a, a)).toBe(true)
    expect(shallowEqual(a, { name: 'Ada', age: 30 })).toBe(true)
    expect(shallowEqual({ rtt: Number.NaN }, { rtt: Number.NaN })).toBe(true)
  })

  it('sees another value, another key and a missing one', () => {
    expect(shallowEqual({ name: 'Ada' }, { name: 'Grace' })).toBe(false)
    expect(shallowEqual<object>({ name: 'Ada' }, { name: 'Ada', age: 30 })).toBe(false)
    expect(shallowEqual<object>({ name: undefined }, { age: undefined })).toBe(false)
  })

  it('does not look inside nested objects', () => {
    const nested = { address: { city: 'Berlin' } }
    expect(shallowEqual(nested, { address: { city: 'Berlin' } })).toBe(false)
    expect(shallowEqual(nested, { ...nested })).toBe(true)
  })
})
