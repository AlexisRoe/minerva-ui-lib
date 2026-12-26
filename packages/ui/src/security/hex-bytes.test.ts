import { describe, expect, it } from 'vitest'
import { characterOf, digitsOf, formatOffset, type Move, numbersOf, stepTo, textOf, toHex } from './hex-bytes.ts'

const GB = 1024 ** 3

describe('a byte in writing', () => {
  it('has two digits in capitals, for every value', () => {
    const all = Array.from({ length: 256 }, (_, value) => toHex(value))
    expect(all.slice(0, 17)).toEqual(['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '0A', '0B', '0C', '0D', '0E', '0F', '10'])
    expect(all[255]).toBe('FF')
    for (const [value, hex] of all.entries()) {
      expect(hex).toMatch(/^[\dA-F]{2}$/)
      expect(Number.parseInt(hex, 16)).toBe(value)
    }
  })

  it('is a character only if it is one of the 95 printable ones of ASCII', () => {
    const printable = Array.from({ length: 256 }, (_, value) => value).filter((value) => characterOf(value) !== undefined)
    expect(printable).toHaveLength(95)
    expect([printable[0], printable.at(-1)]).toEqual([0x20, 0x7e])
    expect(characterOf(0x4d)).toBe('M')
  })

  it('gives numbers with a space between them, and text with a dot for what is not printable', () => {
    const bytes = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x20, 0x0a, 0xe2])
    expect(numbersOf(bytes)).toBe('4D 5A 90 00 20 0A E2')
    expect(textOf(bytes)).toBe('MZ·· ··')
    expect([numbersOf(new Uint8Array()), textOf(new Uint8Array())]).toEqual(['', ''])
  })
})

describe('an offset in writing', () => {
  it.each([
    [0, '00000000'],
    [0x200, '00000200'],
    // From here on the bit operators of JavaScript are wrong.
    [2 * GB, '80000000'],
    [4 * GB - 1, 'FFFFFFFF'],
    [4 * GB, '100000000'],
    [5 * GB + 1, '140000001'],
    [Number.MAX_SAFE_INTEGER, '1FFFFFFFFFFFFF'],
  ])('writes %d as %s', (offset, text) => {
    expect(formatOffset(offset)).toBe(text)
  })

  it('has as many digits as the last one of the table, so that the rows stay in line', () => {
    expect(digitsOf(255)).toBe(8)
    expect(digitsOf(4 * GB + 15)).toBe(9)
    expect(formatOffset(4 * GB - 16, digitsOf(4 * GB + 15))).toBe('0FFFFFFF0')
  })
})

describe('stepTo', () => {
  /** 40 bytes: two rows of 16, and one of 8. */
  const table = { start: 0, end: 40, perRow: 16 }
  const cases: [Move, number, number][] = [
    ['ArrowRight', 0, 1],
    // On in the next row, as the bytes do.
    ['ArrowRight', 15, 16],
    ['ArrowRight', 39, 39],
    ['ArrowLeft', 16, 15],
    ['ArrowLeft', 0, 0],
    ['ArrowDown', 3, 19],
    ['ArrowDown', 35, 35],
    // Nothing stands below it.
    ['ArrowDown', 30, 30],
    ['ArrowUp', 19, 3],
    ['ArrowUp', 3, 3],
    ['Home', 20, 16],
    ['End', 20, 31],
    ['End', 33, 39],
    ['First', 20, 0],
    ['Last', 20, 39],
    ['PageUp', 35, 3],
    ['PageDown', 3, 35],
    // The last row that has this place.
    ['PageDown', 12, 28],
  ]
  it.each(cases)('%s goes from byte %d to byte %d', (move, from, to) => {
    expect(stepTo(move, from, table)).toBe(to)
  })

  it('goes from row to row beyond 4 GB', () => {
    const start = 5 * GB
    const far = { start, end: start + 256, perRow: 16 }
    expect(stepTo('ArrowDown', start + 5, far)).toBe(start + 21)
    expect(stepTo('Home', start + 21, far)).toBe(start + 16)
    expect(stepTo('PageDown', start + 5, far)).toBe(start + 245)
    expect(stepTo('Last', start, far)).toBe(start + 255)
    expect(stepTo('ArrowRight', start + 255, far)).toBe(start + 255)
  })
})
