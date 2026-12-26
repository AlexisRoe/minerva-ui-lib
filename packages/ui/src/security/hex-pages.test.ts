import { describe, expect, it } from 'vitest'
import { bytesOf, failed, goTo, lengthOf, openAt, PAGES_KEPT, parseOffset, type Reading, received, startOf, turned } from './hex-pages.ts'

/* Which page is shown, asked for and kept. How it looks and feels is in tests/browser/hex-view-pages.test.tsx. */

const GB = 1024 ** 3
const page = (length = 256, value = 1): Uint8Array => new Uint8Array(length).fill(value)
/** Answers the page that is asked for. */
const answer = (reading: Reading, length = lengthOf(reading, 256), value = 1): Reading => received(reading, reading.place.start, page(length, value), 256)

describe('an offset people type', () => {
  it.each([
    ['512', 512],
    ['0x200', 512],
    ['0X1fF', 511],
    [' 16 ', 16],
    ['0', 0],
    ['0x140000000', 5 * GB],
    ['5368709120', 5 * GB],
    ['9007199254740991', Number.MAX_SAFE_INTEGER],
  ])('reads %j', (text, offset) => {
    expect(parseOffset(text)).toBe(offset)
  })

  it.each(['', ' ', '-1', '1.5', '1e3', '0x', '0xZZ', 'FF', '1,024', '0x-1', '9007199254740992', '9'.repeat(400), '<b>1</b>', 'Infinity'])(
    'refuses %j',
    (text) => {
      expect(parseOffset(text)).toBeUndefined()
    },
  )
})

describe('where a page starts', () => {
  it('starts at the row with the offset', () => {
    expect(startOf(0x1234, 1_000_000, 256)).toBe(0x1230)
    expect(startOf(0x1234, undefined, 256)).toBe(0x1230)
  })

  it('fills the last page, and shows a small file from its start', () => {
    expect(startOf(999, 1000, 256)).toBe(752)
    expect(startOf(30, 40, 256)).toBe(0)
  })

  it('is right beyond 4 GB', () => {
    expect(startOf(5 * GB + 17, 6 * GB, 256)).toBe(5 * GB + 16)
    expect(startOf(1024 * GB - 1, 1024 * GB, 256)).toBe(1024 * GB - 256)
  })
})

describe('going on', () => {
  it('goes to the page after and before, and stops at both ends', () => {
    const first = openAt(undefined, 600, 256)
    expect(turned(first, -1, 256)).toBe(first)
    const second = turned(first, 1, 256)
    const third = turned(second, 1, 256)
    expect([second.place.start, third.place.start, lengthOf(third, 256)]).toEqual([256, 512, 88])
    expect(turned(third, 1, 256)).toBe(third)
    expect(turned(third, -1, 256).place.start).toBe(256)
  })

  it('stays at the same place in the page, or at the last byte of a shorter one', () => {
    const first = openAt(undefined, 600, 256)
    expect(turned(first, 1, 256, 37).place).toMatchObject({ start: 256, at: 293, chosen: true })
    expect(turned(turned(first, 1, 256), 1, 256, 500).place).toMatchObject({ start: 512, at: 599 })
    // From a page that starts in the middle, the first page still starts at 0.
    expect(turned(goTo(first, 100, 256), -1, 256, 100).place).toMatchObject({ start: 0, at: 4 })
  })

  it('refuses an offset that is not in the file, and stays', () => {
    const first = openAt(undefined, 600, 256)
    expect(goTo(first, 600, 256)).toMatchObject({ place: first.place, missing: true })
    expect(goTo(goTo(first, 600, 256), 599, 256)).toMatchObject({ place: { start: 352, at: 599, chosen: true }, missing: false })
  })

  it('opens at an offset, and at the start if the file has no such offset', () => {
    expect(openAt(300, 1000, 256).place).toMatchObject({ start: 288, at: 300, chosen: false })
    for (const wrong of [1000, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) expect(openAt(wrong, 1000, 256).place).toMatchObject({ start: 0, at: 0 })
  })
})

describe('the pages that are kept', () => {
  it('are the last eight, whatever the file has', () => {
    let reading = answer(openAt(undefined, GB, 256))
    for (let count = 0; count < 20; count++) reading = answer(turned(reading, 1, 256))
    expect(reading.pages).toHaveLength(PAGES_KEPT)
    expect(bytesOf(reading)).toBeDefined()
    expect(bytesOf(turned(reading, -1, 256))).toBeDefined()
  })

  it('never hold a late answer', () => {
    const first = openAt(undefined, GB, 256)
    const second = turned(first, 1, 256)
    expect(received(second, 0, page(), 256)).toBe(second)
    expect(failed(second, 0, 'failed')).toBe(second)
  })

  it('are copies, so that a large buffer behind an answer is freed', () => {
    const large = new Uint8Array(100_000)
    const reading = received(openAt(undefined, GB, 256), 0, large.subarray(0, 256), 256)
    expect(bytesOf(reading)?.buffer.byteLength).toBe(256)
  })
})

describe('an answer that does not fit', () => {
  it.each([0, 255, 257, 1000])('is refused with %d bytes in place of 256', (length) => {
    const reading = answer(openAt(undefined, GB, 256), length)
    expect(reading.problem).toBe('refused')
    expect(bytesOf(reading)).toBeUndefined()
  })

  it.each(['MZ', [0x4d], null, undefined])('is refused if it is %j', (wrong) => {
    expect(received(openAt(undefined, GB, 256), 0, wrong as unknown as Uint8Array, 256).problem).toBe('refused')
  })

  it('is refused as too long also if the size is unknown', () => {
    expect(answer(openAt(undefined, undefined, 256), 257).problem).toBe('refused')
  })
})

describe('a file of unknown size', () => {
  const open = (): Reading => answer(openAt(undefined, undefined, 256))

  it('ends with the first page that is not full', () => {
    const last = answer(turned(open(), 1, 256), 10)
    expect(last).toMatchObject({ size: 266, limit: 266, paged: true })
    expect(turned(last, 1, 256)).toBe(last)
  })

  it('goes back if the page after has nothing, and knows the size then', () => {
    const back = answer(turned(open(), 1, 256, 37), 0)
    expect(back).toMatchObject({ place: { start: 0, at: 37 }, size: 256, missing: false, paged: true })
    expect(turned(back, 1, 256)).toBe(back)
  })

  it('says so if an offset turns out not to be in it', () => {
    const back = answer(goTo(open(), 5000, 256), 0)
    expect(back).toMatchObject({ place: { start: 0 }, size: undefined, limit: 4992, missing: true })
    // Some bytes of the row are there, but not this one.
    expect(answer(goTo(open(), 5000, 256), 4)).toMatchObject({ place: { start: 0 }, size: 4996, missing: true })
  })

  it('starts at 0 if the app asked for a place it does not have', () => {
    expect(answer(openAt(5000, undefined, 256), 0)).toMatchObject({ place: { start: 0 }, missing: false })
  })

  it('has one page if that is all, and can be empty', () => {
    expect(answer(openAt(undefined, undefined, 256), 3)).toMatchObject({ size: 3, paged: false })
    expect(answer(openAt(undefined, undefined, 256), 0)).toMatchObject({ size: 0, paged: false })
  })
})
