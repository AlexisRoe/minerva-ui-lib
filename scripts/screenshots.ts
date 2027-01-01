#!/usr/bin/env node
/*
 * Takes the pictures for README.md from the example screens in Storybook, so they can be renewed
 * after a change to the design. Run `pnpm build:docs` first, and look at the result before
 * committing it. On one computer, the same Storybook gives the same files. Not part of CI, which
 * compares a list of its own (`pnpm check:pictures`).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { missingStories, type StorybookIndex, shots } from './lib/shots.ts'
import { serveStatic } from './lib/static-server.ts'
import { takePicture } from './lib/take-picture.ts'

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
  for (const shot of shots) {
    writeFileSync(`${target}${shot.file}.png`, await takePicture(browser, server.url, shot, 2))
    console.log(`Wrote docs/screenshots/${shot.file}.png`)
  }
} finally {
  await browser.close()
  await server.close()
}
