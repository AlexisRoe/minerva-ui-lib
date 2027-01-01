/*
 * Takes the picture of one story from the built Storybook. Time, language, time zone and motion are
 * fixed, so the same Storybook gives the same picture on the same computer. Used for the README
 * (`pnpm screenshots`) and for the comparison in CI (`pnpm check:pictures`).
 */
import type { Browser } from 'playwright'
import type { Shot } from './shots.ts'

/** What Storybook reports once a story and its own test are through. */
interface Finished {
  readonly storyId: string
  readonly status: string
}

/** The story as a PNG. Throws if the story's own test failed, because the picture would be wrong. */
export async function takePicture(browser: Browser, storybook: string, { story, width, height }: Shot, scale: number): Promise<Buffer> {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
    reducedMotion: 'reduce',
    // The story decides about light and dark; the computer decides about nothing.
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'UTC',
  })
  try {
    await page.clock.setFixedTime('2026-12-24T09:00:00Z')
    await page.goto(`${storybook}/iframe.html?viewMode=story&id=${story}`)
    // The story's own test may still open or select something, so wait until Storybook reports its end.
    const finished = await page.waitForFunction(() => {
      const { __STORYBOOK_ADDONS_CHANNEL__: channel } = globalThis as { __STORYBOOK_ADDONS_CHANNEL__?: { last(event: string): unknown[] | undefined } }
      const result = channel?.last('storyFinished')?.[0] as Finished | undefined
      return result && { storyId: result.storyId, status: result.status }
    })
    const { storyId, status } = (await finished.jsonValue()) as Finished
    if (storyId !== story || status !== 'success') throw new Error(`${story}: the story ended with "${status}" (${storyId}), so its picture would be wrong.`)
    // That test may leave the focus, the pointer or the page somewhere.
    await page.mouse.move(0, 0)
    await page.evaluate(async () => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      scrollTo(0, 0)
      await document.fonts.ready
    })
    return await page.screenshot({ animations: 'disabled' })
  } finally {
    await page.close()
  }
}
