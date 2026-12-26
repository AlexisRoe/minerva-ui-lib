#!/usr/bin/env node
/*
 * Takes the pictures for README.md from the example screens in Storybook, so they can be renewed
 * after a change to the design. Run `pnpm build:docs` first, and look at the result before
 * committing it. On one computer, the same Storybook gives the same files. Not part of CI: fonts
 * render differently on each system.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { missingStories, type StorybookIndex, shots } from './lib/shots.ts'
import { serveStatic } from './lib/static-server.ts'

/** What Storybook reports once a story and its own test are through. */
interface Finished {
  readonly storyId: string
  readonly status: string
}

const target = fileURLToPath(new URL('../docs/screenshots/', import.meta.url))
const storybook = fileURLToPath(new URL('../apps/docs/storybook-static/', import.meta.url))
const missing = missingStories(shots, JSON.parse(readFileSync(`${storybook}index.json`, 'utf8')) as StorybookIndex)
if (missing.length > 0) {
  console.error(missing.join('\n'))
  process.exit(1)
}

const server = await serveStatic(storybook, () => ({}))
const browser = await chromium.launch()
try {
  for (const { file, story, width, height } of shots) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
      // The story decides about light and dark; the computer decides about nothing.
      colorScheme: 'light',
      locale: 'en-US',
      timezoneId: 'UTC',
    })
    await page.clock.setFixedTime('2026-12-24T09:00:00Z')
    await page.goto(`${server.url}/iframe.html?viewMode=story&id=${story}`)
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
    await page.screenshot({ path: `${target}${file}.png`, animations: 'disabled' })
    console.log(`Wrote docs/screenshots/${file}.png`)
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
