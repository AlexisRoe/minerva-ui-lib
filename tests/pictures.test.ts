import { readFileSync } from 'node:fs'
import { type Browser, chromium, type Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { unknownPictures, verdict } from '../scripts/check-pictures.ts'
import { comparePictures, describeDifference } from '../scripts/lib/compare-pictures.ts'
import { missingStories, screens } from '../scripts/lib/shots.ts'

let browser: Browser
let page: Page

beforeAll(async () => {
  browser = await chromium.launch()
  page = await browser.newPage({ viewport: { width: 320, height: 120 } })
})
afterAll(() => browser.close())

const picture = async (style = '', width = 320): Promise<Buffer> => {
  await page.setViewportSize({ width, height: 120 })
  await page.setContent(
    `<style>body { margin: 16px; font: 16px/24px sans-serif; background: #ffffff; color: #555555 } button { margin: 0; padding: 8px; ${style} }</style>
     <p>Five emails wait for a decision.</p><button>Release</button>`,
  )
  return page.screenshot()
}
const compare = async (before: Buffer, after: Buffer) => comparePictures(page, before, after)

describe('comparing two pictures of a screen', () => {
  it('finds no difference between two pictures of the same page', async () => {
    const difference = await compare(await picture(), await picture())
    expect(difference).toEqual({ same: true })
  })

  it('notices grey text that became slightly lighter, from #555 to #666', async () => {
    const before = await picture()
    const after = await picture('} p { color: #666666')
    const difference = await compare(before, after)
    if (difference.same || difference.kind !== 'pixels') throw new Error('The difference was not found.')
    expect(difference.pixels).toBeGreaterThan(50)
    expect(difference.total).toBe(320 * 120)
    // 0x66 - 0x55: no pixel can differ by more.
    expect(difference.strongest).toBe(17)
  })

  it('notices one pixel of space', async () => {
    const difference = await compare(await picture(), await picture('margin-left: 1px;'))
    if (difference.same || difference.kind !== 'pixels') throw new Error('The difference was not found.')
    expect(difference.pixels).toBeGreaterThan(20)
    // Only the button moved: the text above it is not part of the area.
    expect(difference.area.top).toBeGreaterThan(50)
    expect(difference.area.left).toBe(16)
  })

  it('offers a picture of the difference, in the same size', async () => {
    const difference = await compare(await picture(), await picture('margin-left: 1px;'))
    if (difference.same || difference.kind !== 'pixels') throw new Error('The difference was not found.')
    // A PNG says its width and height in these bytes.
    expect([difference.picture.readUInt32BE(16), difference.picture.readUInt32BE(20)]).toEqual([320, 120])
  })

  it('notices another size, and names both', async () => {
    const difference = await compare(await picture(), await picture('', 321))
    expect(difference).toEqual({ same: false, kind: 'size', before: { width: 320, height: 120 }, after: { width: 321, height: 120 } })
  })
})

describe('the sentence about a difference', () => {
  it('says how much differs, how strongly and where', () => {
    const difference = {
      same: false,
      kind: 'pixels',
      pixels: 1234,
      total: 1_024_000,
      strongest: 17,
      area: { left: 10, top: 20, right: 30, bottom: 40 },
      picture: Buffer.alloc(0),
    } as const
    expect(describeDifference(difference)).toBe('1,234 of 1,024,000 pixels differ (0.121%), by at most 17 of 255, between 10,20 and 30,40.')
  })

  it('never rounds a small difference to nothing', () => {
    const area = { left: 1, top: 1, right: 1, bottom: 1 }
    const difference = { same: false, kind: 'pixels', pixels: 1, total: 1_024_000, strongest: 1, area, picture: Buffer.alloc(0) } as const
    expect(describeDifference(difference)).toContain('1 of 1,024,000 pixels differ (under 0.001%)')
  })

  it('names both sizes', () => {
    expect(describeDifference({ same: false, kind: 'size', before: { width: 1280, height: 800 }, after: { width: 1280, height: 801 } })).toBe(
      'It was 1280 by 800 pixels, and is now 1280 by 801.',
    )
  })
})

describe('the result of the check', () => {
  const nothing = { broken: [], changed: [] }

  it('passes when nothing differs', () => {
    expect(verdict(nothing, true)).toBe('pass')
    expect(verdict(nothing, false)).toBe('pass')
  })

  it('fails in CI for a picture that differs or is missing', () => {
    expect(verdict({ broken: [], changed: ['queue: no picture yet.'] }, true)).toBe('fail')
  })

  it('only tells about it on another computer, where fonts look different', () => {
    expect(verdict({ broken: [], changed: ['queue: 1 pixel.'] }, false)).toBe('tell')
  })

  it('fails everywhere for what no font explains, such as a story that is gone', () => {
    expect(verdict({ broken: ['queue: no story.'], changed: [] }, false)).toBe('fail')
  })
})

describe('the list of screens', () => {
  it('has at most ten, each with its own name', () => {
    expect(screens.length).toBeLessThanOrEqual(10)
    expect(new Set(screens.map(({ file }) => file)).size).toBe(screens.length)
  })

  it('names the picture and the story when the story is gone', () => {
    expect(missingStories([{ file: 'queue', story: 'gone--away' }], { entries: {} }, 'tests/pictures')).toEqual([
      'tests/pictures/queue.png: Storybook has no story "gone--away". Change it in scripts/lib/shots.ts.',
    ])
  })

  it('finds a picture that belongs to no screen', () => {
    expect(unknownPictures(['queue.png', 'old.png', 'README.md'], [{ file: 'queue' }])).toEqual([
      'tests/pictures/old.png belongs to no screen in scripts/lib/shots.ts. Delete it.',
    ])
  })
})

describe('the download in CI', () => {
  const workflow = (name: string): string => readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8')
  const pin = /actions\/upload-artifact@[0-9a-f]{40}/g

  it('uses the one action that the release uses, at the same commit', () => {
    expect(workflow('ci').match(pin)).toHaveLength(1)
    // The release uses it more than once. Every use has to be this commit.
    expect(workflow('ci').match(pin)).toEqual([...new Set(workflow('release').match(pin))])
  })

  it('exists only when the pictures differ', () => {
    expect(workflow('ci')).toMatch(/if: failure\(\) && steps\.pictures\.outcome == 'failure'\n\s+uses: actions\/upload-artifact@/)
  })
})
