#!/usr/bin/env node
/*
 * Takes the pictures for README.md from the example screens in Storybook, so they can be renewed
 * after a change to the design. Run `pnpm build:docs` first, and look at the result before
 * committing it. Not part of CI: fonts render differently on each system.
 */
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { serveStatic } from './lib/static-server.ts'

interface Shot {
  readonly file: string
  /** The story's id in Storybook. */
  readonly story: string
  readonly width: number
  readonly height: number
  /** In the dark mode. */
  readonly dark?: true
}

const shots: readonly Shot[] = [
  { file: 'application', story: 'examples-desktop-app--calendar', width: 1280, height: 800 },
  { file: 'inspect-email', story: 'views-inspect-an-email--wide', width: 1280, height: 800, dark: true },
  { file: 'website', story: 'examples-website--product', width: 1280, height: 800 },
  { file: 'signals', story: 'examples-signals-of-an-email--light', width: 1280, height: 800 },
  { file: 'report-log', story: 'examples-report-log--light', width: 1280, height: 800 },
  { file: 'phone', story: 'examples-desktop-app-on-a-phone--calendar', width: 320, height: 640 },
]

const target = fileURLToPath(new URL('../docs/screenshots/', import.meta.url))
const server = await serveStatic(fileURLToPath(new URL('../apps/docs/storybook-static/', import.meta.url)), () => ({}))
const browser = await chromium.launch()
try {
  for (const { file, story, width, height, dark } of shots) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
    await page.goto(`${server.url}/iframe.html?viewMode=story&id=${story}${dark ? '&globals=ground:night' : ''}`)
    await page.locator('#storybook-root > *').first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    // The story's own test may still open or select something.
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${target}${file}.png` })
    console.log(`Wrote docs/screenshots/${file}.png`)
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
