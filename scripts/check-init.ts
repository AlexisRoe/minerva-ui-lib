#!/usr/bin/env node
/*
 * The gate of Phase 7 for the CLI (spec sections 11 and 14): the documented commands turn an empty
 * folder into an app that type-checks, passes lint, tests and `doctor`, builds, and runs under its
 * Content-Security-Policy. Run `pnpm build` first. Both profiles are checked; the add-in only up to
 * its build, because its policy lets only Outlook frame it.
 */
import { execFile } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from 'playwright'
import { watchViolations } from './lib/csp-probe.ts'
import { serveStatic } from './lib/static-server.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const work = mkdtempSync(join(tmpdir(), 'minerva-init-'))
process.on('exit', () => rmSync(work, { recursive: true, force: true }))

const execute = promisify(execFile)

/** Runs pnpm and prints its output in one piece, because several commands run at the same time. */
async function run(cwd: string, ...args: string[]): Promise<void> {
  const started = Date.now()
  const { ok, output } = await execute('pnpm', args, { cwd, maxBuffer: 64 * 1024 * 1024 }).then(
    ({ stdout, stderr }) => ({ ok: true, output: stdout + stderr }),
    (error: { stdout: string; stderr: string }) => ({ ok: false, output: error.stdout + error.stderr }),
  )
  console.log(`\n${basename(cwd)} $ pnpm ${args.join(' ')}   (${((Date.now() - started) / 1000).toFixed(1)}s)\n${output.trimEnd()}`)
  if (!ok) throw new Error(`"pnpm ${args.join(' ')}" failed in the new ${basename(cwd)}. Its output is above.`)
}

/** Runs a command that must fail, and returns what it printed. */
async function refused(cwd: string, ...args: string[]): Promise<string> {
  const { code, output } = await execute('pnpm', args, { cwd }).then(
    ({ stdout, stderr }) => ({ code: 0, output: stdout + stderr }),
    (error: { code: number; stdout: string; stderr: string }) => ({ code: error.code, output: error.stdout + error.stderr }),
  )
  if (code !== 1) throw new Error(`"pnpm ${args.join(' ')}" ended with ${code}, expected 1.\n${output}`)
  return output
}

/** Waits for all of them, so no command still runs in a folder that is about to be deleted. */
async function together(tasks: readonly Promise<unknown>[]): Promise<void> {
  const failed = (await Promise.allSettled(tasks)).filter((result) => result.status === 'rejected')
  if (failed.length > 0) throw new Error(failed.map(({ reason }) => (reason as Error).message).join('\n'))
}

async function createApp(profile: 'app' | 'outlook-addin'): Promise<string> {
  const app = join(work, profile)
  mkdirSync(join(app, '.pack'), { recursive: true })
  copyFileSync(join(work, 'minerva-ui-lib.tgz'), join(app, '.pack/minerva-ui-lib.tgz'))
  await run(app, 'init')
  await run(app, 'add', '--save-exact', './.pack/minerva-ui-lib.tgz')
  await run(app, 'exec', 'minerva-ui-lib', 'init', '--profile', profile)
  await run(app, 'clean', '--lockfile')
  // CI freezes the lockfile by default, and init has just added packages.
  await run(app, 'install', '--no-frozen-lockfile')
  await together(['typecheck', 'lint', 'test', 'build', 'check:pinned', 'check:minerva'].map((script) => run(app, script)))
  return app
}

async function openInBrowser(app: string): Promise<void> {
  const headers = JSON.parse(readFileSync(join(app, 'dist-headers/security-headers.json'), 'utf8')) as Record<string, string>
  const server = await serveStatic(join(app, 'dist'), () => headers, true)
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const log = await watchViolations(page)
    await page.goto(server.url)
    await page.getByRole('button', { name: 'Report email' }).click()
    await page.getByRole('status').getByText('Thanks for reporting this.').waitFor()
    const icons = page.locator(['icon', 'apple-touch-icon', 'manifest'].map((rel) => `link[rel=${rel}]`).join())
    for (const href of await icons.evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href))) {
      const response = await page.request.get(href)
      if (!response.ok() || response.headers()['content-type']?.includes('html')) throw new Error(`${href} is linked but not served.`)
    }
    const violations = await log.all()
    if (violations.length > 0) throw new Error(`The new app breaks its own policy:\n${violations.join('\n')}`)
    console.log('\nok   The built app runs under its policy with 0 violations, and serves its icons.')
  } finally {
    await browser.close()
    await server.close()
  }
}

/** A second run changes nothing, and doctor notices what goes wrong later. */
async function breakIt(app: string): Promise<void> {
  const before = readFileSync(join(app, 'package.json'), 'utf8')
  await run(app, 'exec', 'minerva-ui-lib', 'init')
  if (readFileSync(join(app, 'package.json'), 'utf8') !== before) throw new Error('A second init changed package.json.')

  const config = join(app, 'vite.config.ts')
  const good = readFileSync(config, 'utf8')
  writeFileSync(
    config,
    good.replace('defineMinervaConfig()', "defineMinervaConfig({ overrides: { preview: { headers: { 'X-Frame-Options': 'ALLOWALL' } } } })"),
  )
  if (!(await refused(app, 'check:minerva')).includes("preview.headers['X-Frame-Options']")) throw new Error('doctor missed a weakened header.')
  writeFileSync(config, good)

  const drawing = await refused(app, 'exec', 'minerva-ui-lib', 'icons', '--master', 'mark.svg', '--force')
  if (!drawing.includes('pnpm add -D --save-exact sharp')) throw new Error(`Without sharp, icons does not say what to install:\n${drawing}`)
  copyFileSync(join(root, 'packages/ui/assets/logo/minerva-mark-ink.svg'), join(app, 'mark.svg'))
  const { version } = JSON.parse(readFileSync(join(root, 'packages/ui/node_modules/sharp/package.json'), 'utf8')) as { version: string }
  await run(app, 'add', '-D', '--save-exact', `sharp@${version}`)
  await run(app, 'exec', 'minerva-ui-lib', 'icons', '--master', 'mark.svg', '--force')
  await run(app, 'exec', 'minerva-ui-lib', 'icons', '--master', 'mark.svg', '--check')
  await run(app, 'check:minerva')
}

if (!existsSync(join(root, 'packages/ui/dist/cli/index.mjs'))) throw new Error('packages/ui/dist is missing. Run: pnpm build')
await run(root, '--dir', 'packages/ui', 'pack', '--out', join(work, 'minerva-ui-lib.tgz'))
async function checkApp(): Promise<void> {
  const app = await createApp('app')
  await openInBrowser(app)
  await breakIt(app)
}
await together([checkApp(), createApp('outlook-addin')])
console.log('\nThe documented commands turn an empty folder into a working app, for both profiles.')
