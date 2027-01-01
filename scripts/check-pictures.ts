#!/usr/bin/env node
/*
 * Compares a few screens of Storybook with their pictures in tests/pictures/, so that no change alters
 * the look by accident (ADR 0061). Run `pnpm build:docs` first.
 *
 *   pnpm check:pictures
 *
 * Fonts look different on each system, so the pictures come from CI's container, and only CI fails for
 * a difference. On your computer the check tells you what differs and passes. New pictures and the
 * differences are written to picture-check/, which CI offers as a download. How to accept a new look:
 * docs/guides/testing.md.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { comparePictures, describeDifference } from './lib/compare-pictures.ts'
import { missingStories, type Shot, type StorybookIndex, screens } from './lib/shots.ts'
import { serveStatic } from './lib/static-server.ts'
import { takePicture } from './lib/take-picture.ts'

const FOLDER = 'tests/pictures'

/** What the check found, one sentence each. */
export interface Findings {
  /** Wrong on every computer: a story that is gone or fails, or a picture of no screen. */
  readonly broken: readonly string[]
  /** Differs from the picture, or has none yet. Only CI can judge it. */
  readonly changed: readonly string[]
}

/** `tell` means: say what differs, and pass. Never in CI. */
export function verdict({ broken, changed }: Findings, inCi: boolean): 'pass' | 'tell' | 'fail' {
  if (broken.length > 0) return 'fail'
  if (changed.length === 0) return 'pass'
  return inCi ? 'fail' : 'tell'
}

/** Pictures left over after a screen was renamed or removed. */
export function unknownPictures(names: readonly string[], list: readonly Pick<Shot, 'file'>[]): string[] {
  return names
    .filter((name) => name.endsWith('.png') && !list.some(({ file }) => name === `${file}.png`))
    .map((name) => `${FOLDER}/${name} belongs to no screen in scripts/lib/shots.ts. Delete it.`)
}

async function check(): Promise<Findings> {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const pictures = `${root}${FOLDER}/`
  const storybook = `${root}apps/docs/storybook-static/`
  const out = `${root}picture-check/`
  rmSync(out, { recursive: true, force: true })

  const offer = (folder: 'new' | 'differences', file: string, picture: Buffer): void => {
    mkdirSync(`${out}${folder}`, { recursive: true })
    writeFileSync(`${out}${folder}/${file}.png`, picture)
  }

  const index = JSON.parse(readFileSync(`${storybook}index.json`, 'utf8')) as StorybookIndex
  const broken = [...missingStories(screens, index, FOLDER), ...unknownPictures(existsSync(pictures) ? readdirSync(pictures) : [], screens)]
  const changed: string[] = []

  const server = await serveStatic(storybook, () => ({}))
  const browser = await chromium.launch()
  try {
    const canvas = await browser.newPage()
    for (const screen of screens.filter(({ story }) => index.entries[story]?.type === 'story')) {
      const { file } = screen
      const now = await takePicture(browser, server.url, screen, 1).catch((error: unknown) => {
        broken.push(`${file}: ${error instanceof Error ? error.message : String(error)}`)
      })
      if (now === undefined) continue
      if (!existsSync(`${pictures}${file}.png`)) {
        changed.push(`${file}: there is no ${FOLDER}/${file}.png yet.`)
        offer('new', file, now)
        continue
      }
      const difference = await comparePictures(canvas, readFileSync(`${pictures}${file}.png`), now)
      if (difference.same) {
        console.log(`ok   ${file}`)
        continue
      }
      changed.push(`${file}: ${describeDifference(difference)}`)
      offer('new', file, now)
      if (difference.kind === 'pixels') offer('differences', file, difference.picture)
    }
  } finally {
    await browser.close()
    await server.close()
  }
  return { broken, changed }
}

if (import.meta.main) {
  const findings = await check()
  const result = verdict(findings, Boolean(process.env.CI))
  for (const line of [...findings.broken, ...findings.changed]) console.log(`${result === 'fail' ? 'FAIL' : 'note'} ${line}`)
  if (result === 'pass') console.log(`\nAll ${screens.length} screens look like their pictures.`)
  if (result === 'tell')
    console.log('\nThis does not fail here: fonts look different on each system, and the pictures come from CI. CI decides. See picture-check/.')
  if (result === 'fail') {
    console.error(
      findings.changed.length > 0
        ? '\nNot on purpose? Fix the change. On purpose? Take the new pictures from this run, look at each one, and commit it: docs/guides/testing.md.'
        : '\nThe check could not compare every screen.',
    )
    process.exitCode = 1
  }
}
