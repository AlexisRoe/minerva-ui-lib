#!/usr/bin/env node
/*
 * The gates of Phases 2 and 5 (spec section 14): the consumer app installs the packed tarball, uses
 * every factory, and runs under the full CSP with zero violations, and Button is within budget.
 *
 *  1. Pack packages/ui (run `pnpm build` first) into apps/consumer/.pack/.
 *  2. Install it in apps/consumer. The lockfile is committed; only the tarball's integrity line
 *     may differ, because the package changes with every commit. Anything else fails.
 *  3. Type-check, lint, test, build and size-check the consumer app with the shipped presets.
 *  4. Open it in Chromium three ways, each with the real policy, and use every component:
 *     the built files served with dist-headers/security-headers.json, Vite's preview server,
 *     and Vite's dev server with its nonce.
 */
import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from 'playwright'
import { engines, probeInlineScript, watchViolations } from './lib/csp-probe.ts'
import { serveStatic } from './lib/static-server.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const app = fileURLToPath(new URL('../apps/consumer/', import.meta.url))
const lockfile = `${app}pnpm-lock.yaml`

function run(command: string, args: string[], cwd: string): void {
  console.log(`\n$ ${command} ${args.join(' ')}`)
  execFileSync(command, args, { cwd, stdio: 'inherit' })
}

function packAndInstall(): void {
  if (!existsSync(`${root}packages/ui/dist/components/button.mjs`)) throw new Error('packages/ui/dist is missing. Run: pnpm build')
  run('pnpm', ['--dir', 'packages/ui', 'pack', '--out', '../../apps/consumer/.pack/minerva-ui-lib.tgz'], root)
  const committed = readFileSync(lockfile, 'utf8')
  // The committed lockfile comes back when the check ends, however it ends. Not earlier: the
  // consumer's scripts below compare node_modules with the lockfile and would try to reinstall.
  process.on('exit', () => writeFileSync(lockfile, committed))
  // CI makes installs frozen by default, which refuses --update-checksums. The diff below
  // stands in for the frozen check: any change besides the tarball's checksum fails.
  run('pnpm', ['install', '--no-frozen-lockfile', '--update-checksums', '--prefer-offline'], app)
  const changed = diffLines(committed, readFileSync(lockfile, 'utf8')).filter(
    (line) => !/^\s+resolution: \{integrity: sha512-[^,]+, tarball: file:\.pack\/minerva-ui-lib\.tgz\}$/.test(line),
  )
  if (changed.length > 0) {
    throw new Error(
      `apps/consumer/pnpm-lock.yaml changed beyond the tarball's integrity:\n${changed.join('\n')}\n` +
        'The package has a new version, or it gained or lost a dependency. Run `pnpm --dir apps/consumer install` and commit the lockfile.',
    )
  }
}

function diffLines(before: string, after: string): string[] {
  const a = before.split('\n')
  const b = after.split('\n')
  if (a.length !== b.length) return [`(line count ${a.length} -> ${b.length})`]
  return b.filter((line, i) => line !== a[i])
}

async function waitForServer(url: string, child: ChildProcess): Promise<void> {
  let last = 'no answer'
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`The server for ${url} exited with ${child.exitCode}.`)
    try {
      const response = await fetch(url)
      if (response.ok) return
      last = `status ${response.status}`
    } catch (error) {
      const { message, cause } = error as Error
      last = `${message}: ${cause instanceof AggregateError ? cause.errors.join('; ') : cause}`
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`${url} did not start (${last}).`)
}

function startVite(args: string[]): ChildProcess {
  return spawn('pnpm', ['exec', 'vite', ...args], { cwd: app, stdio: ['ignore', 'inherit', 'inherit'] })
}

/** Uses every component as a person would, by keyboard where it matters. */
async function useTheApp(page: Page): Promise<void> {
  await page.getByRole('heading', { name: 'Quarantine' }).waitFor()
  const input = page.getByRole('textbox', { name: 'Help address' })
  await page.getByRole('button', { name: 'Save address' }).click()
  await page.getByText('Check this:').waitFor()
  if ((await input.getAttribute('aria-invalid')) !== 'true') throw new Error('The invalid field has no aria-invalid.')
  await input.fill('help@example.com')
  await page.getByRole('button', { name: 'Save address' }).click()
  await page.getByText('Check this:').waitFor({ state: 'detached' })

  const trigger = page.getByRole('button', { name: 'Release email' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Release this email?' })
  await dialog.waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  if (!(await trigger.evaluate((el) => el === document.activeElement))) throw new Error('Focus did not return to the trigger.')
  await trigger.click()
  await dialog.getByRole('button', { name: 'Release email' }).click()
  await page.getByRole('status').getByText('Released.').waitFor()

  // Hostile content stays text: a marker for the override, no image, the real host, no link.
  const email = page.getByRole('region', { name: 'Reported email' })
  await email.getByText('U+202E').waitFor()
  if ((await email.locator('img, a').count()) > 0) throw new Error('Hostile content in the reported email became markup.')
  await email.getByText('evil.example', { exact: true }).waitFor()
  // The copy button works under the policy. The browser may refuse the clipboard; both outcomes are text.
  await email.getByRole('button', { name: 'Copy address' }).click()
  await email
    .getByRole('status')
    .getByText(/Copied|Could not copy/)
    .waitFor()

  // HexView: chosen and copied with real keys, in every browser. The numbers come from the server, through `fromUrl`.
  await page.evaluate(() => {
    addEventListener('copy', (event) => {
      document.documentElement.dataset.copied = event.clipboardData?.getData('text/plain') ?? ''
    })
  })
  await page.getByRole('gridcell').first().click()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Shift+ArrowRight')
  await page.keyboard.press('ControlOrMeta+c')
  await page.waitForFunction(() => document.documentElement.dataset.copied !== undefined)
  const copied = await page.evaluate(() => document.documentElement.dataset.copied)
  if (copied !== '5A 90') throw new Error(`HexView copied "${copied}".`)
  // The next page has other bytes, and people are at the same place in it.
  await page.keyboard.press('PageDown')
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label')?.startsWith('02,'))
  const place = await page.evaluate(() => (document.activeElement as HTMLElement).dataset.offset)
  if (place !== '258') throw new Error(`HexView went to byte ${place}.`)
  // `fromUrl` refuses a server that sends a whole file, and `fromBlob` reads a file of the device.
  const wrong = page.getByRole('region', { name: 'no-attachment.pdf' })
  await wrong.getByRole('button', { name: 'Try again' }).waitFor()
  if ((await wrong.getByRole('gridcell').count()) > 0) throw new Error('fromUrl showed a whole file.')
  await page.getByRole('region', { name: 'archive.zip' }).getByRole('gridcell', { name: '50, character P' }).waitFor()

  if ((await page.getByRole('link', { name: 'Back to the list' }).getAttribute('href')) !== '/') throw new Error('safeRedirectPath did not fall back to "/".')

  // The self-hosted font loaded under font-src 'self'. All other text uses the fonts of the device (ADR 0044).
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family)
  })
  if (!fonts.some((f) => f.includes('Roboto Mono'))) throw new Error(`Roboto Mono did not load (loaded: ${fonts.join(', ') || 'none'}).`)
}

/** What the build recorded for `useBuildInfo`: the same in the dev server, the preview and the built files. */
async function readTheBuild(page: Page): Promise<void> {
  const sha = process.env.WORKERS_CI_COMMIT_SHA ?? process.env.GITHUB_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { cwd: app, encoding: 'utf8' })
  const commit = sha.slice(0, 7)
  const shown = JSON.parse((await page.locator('[data-build]').getAttribute('data-build')) ?? '{}')
  const { builtAt, ...rest } = shown as Record<string, string>
  const wanted = JSON.stringify({ version: '1.2.3', commit, commitUrl: `https://github.com/example/app/commit/${commit}` })
  if (JSON.stringify(rest) !== wanted) throw new Error(`useBuildInfo shows ${JSON.stringify(rest)}, not ${wanted}.`)
  // Vite keeps a copy of the package between two starts. An old time would mean that it kept the values too.
  const age = Date.now() - Date.parse(builtAt ?? '')
  if (!(age >= 0 && age < 15 * 60_000)) throw new Error(`useBuildInfo says the app was built at ${builtAt}.`)
}

/** Switches to a language that is loaded on demand, and back. */
async function switchTheLanguage(page: Page): Promise<void> {
  for (const [name, language] of [
    ['Deutsch', 'de'],
    ['English', 'en'],
  ] as const) {
    await page.getByRole('button', { name }).click()
    await page.waitForFunction((wanted) => document.documentElement.lang === wanted, language)
  }
}

/**
 * The dark mode without a white flash (ADR 0053): the page has the colours of the system before any
 * script has run, and keeps them once React has started. Scripts are held back to look in between.
 */
async function startInTheDark(engine: (typeof engines)[number], url: string, failures: string[]): Promise<void> {
  const browser = await engine.launch()
  try {
    for (const [colorScheme, ground, background] of [
      ['dark', 'night', 'rgb(10, 10, 10)'],
      ['light', 'paper', 'rgb(255, 255, 255)'],
    ] as const) {
      const page = await browser.newPage({ colorScheme })
      const scripts = Promise.withResolvers<void>()
      await page.route('**/*.js', async (route) => {
        await scripts.promise
        await route.continue()
      })
      const look = () => page.evaluate(() => `${document.documentElement.dataset.ground} ${getComputedStyle(document.documentElement).backgroundColor}`)
      await page.goto(url, { waitUntil: 'commit' })
      await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--background') !== '', undefined, { polling: 50 })
      const before = await look()
      scripts.resolve()
      await page.getByRole('heading', { name: 'Quarantine' }).waitFor()
      const after = await look()
      if (before !== `system ${background}`) failures.push(`${engine.name()}, ${colorScheme}: before the scripts the page is "${before}"`)
      if (after !== `${ground} ${background}`) failures.push(`${engine.name()}, ${colorScheme}: after the start the page is "${after}"`)
      console.log(`     ${engine.name()}, ${colorScheme}: ${before} -> ${after}`)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

/** The app foundation (spec section 7): router, query, store, language, toast, ground and reset. */
async function useTheFoundation(page: Page): Promise<void> {
  const title = (text: string) => page.waitForFunction((wanted) => document.title === wanted, `${text} · Minerva consumer test`)
  const ground = (): Promise<string | undefined> => page.evaluate(() => document.documentElement.dataset.ground)
  const stored = async (): Promise<string | undefined> => {
    const { origins } = await page.context().storageState()
    return origins.flatMap((origin) => origin.localStorage).find((item) => item.name === 'table-settings')?.value
  }
  await title('Quarantine')

  await page.getByRole('link', { name: 'Reports' }).click()
  await page.getByText('Parcel waiting').waitFor()
  await title('Reports')
  await page.waitForFunction(() => document.activeElement?.tagName === 'H1')
  if ((await ground()) !== 'night') throw new Error('useGround did not set the dark ground.')
  // The Minerva components (spec 6.4). The quoted email stays text, and Minerva's buttons stand outside it.
  await page.getByRole('img', { name: 'Minerva' }).waitFor()
  const email = page.getByRole('region', { name: 'Reported email' })
  await email.getByText('U+202E').waitFor()
  if ((await email.locator('img, a, button').count()) > 0) throw new Error('Hostile content in EmailSummaryCard became markup.')
  await page.getByRole('button', { name: 'Quarantine email' }).click()
  await page.getByText('In quarantine.').waitFor()

  // Hooks: a saved file, a held page and the clipboard work under the policy. The browser may refuse
  // the clipboard; both answers are fine, but there must be one.
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save as CSV' }).click()
  const file = await saved
  if (file.suggestedFilename() !== 'reports.csv') throw new Error(`useDownload saved "${file.suggestedFilename()}".`)
  if (readFileSync(await file.path(), 'utf8') !== 'subject\nParcel waiting\n') throw new Error('useDownload saved something else.')
  await page.getByRole('button', { name: 'Hold the page' }).click()
  await page.waitForFunction(() => getComputedStyle(document.body).overflowY === 'hidden')
  await page.getByRole('button', { name: 'Hold the page' }).click()
  await page.waitForFunction(() => getComputedStyle(document.body).overflowY !== 'hidden')
  await page.getByRole('button', { name: 'Copy number' }).click()
  await page.locator('[data-copy=copied], [data-copy=failed]').waitFor()

  // A date by typing and with the calendar, whose package must not need a style the policy blocks (ADR 0048).
  const day = page.getByRole('textbox', { name: 'First day' })
  await day.fill('02/31/2026')
  await day.press('Tab')
  await page.getByText('February 2026 has only 28 days').waitFor()
  await day.fill('10/01/2026')
  await page.getByRole('button', { name: /^Change the date/ }).click()
  await page.getByRole('button', { name: 'Friday, October 9, 2026' }).click()
  await page.getByRole('dialog', { name: 'Choose a date' }).waitFor({ state: 'detached' })
  if ((await day.inputValue()) !== '10/09/2026') throw new Error('The calendar did not set the date.')

  await page.getByRole('button', { name: 'Compact rows' }).click()
  await page.locator('ul[data-compact]').waitFor()
  if (!(await stored())?.includes('"compact":true')) throw new Error('The store did not keep its listed key.')
  if ((await stored())?.includes('opened')) throw new Error('The store kept a key that is not listed.')

  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.getByRole('dialog', { name: 'You are signed out.' }).waitFor()
  await title('Quarantine')
  if ((await stored()) !== undefined) throw new Error('resetClientState left something in the browser storage.')
  if ((await ground()) !== 'paper') throw new Error('useGround did not restore the light ground.')

  const response = await page.goto(new URL('/nowhere', page.url()).href)
  if (!response?.ok()) throw new Error('The server has no fallback to index.html.')
  await page.getByRole('heading', { name: 'This page does not exist' }).waitFor()
}

async function check(target: string, url: string, failures: string[]): Promise<void> {
  for (const engine of engines) await checkIn(engine, `${target}, ${engine.name()}`, url, failures)
}

async function checkIn(engine: (typeof engines)[number], name: string, url: string, failures: string[]): Promise<void> {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage()
    const log = await watchViolations(page)
    const response = await page.goto(url)
    const policy = response?.headers()['content-security-policy'] ?? ''
    if (!policy.includes("default-src 'none'") || !policy.includes("require-trusted-types-for 'script'"))
      failures.push(`${name}: the response has no full policy (${policy || 'none'})`)
    try {
      await useTheApp(page)
      await readTheBuild(page)
      await switchTheLanguage(page)
      await useTheFoundation(page)
    } catch (error) {
      failures.push(`${name}: ${(error as Error).message.split('\n')[0]}`)
    }
    const violations = await log.all()
    for (const v of violations) failures.push(`${name}: ${v}`)
    const probe = await probeInlineScript(page)
    if (probe.length === 0) failures.push(`${name}: the probe inline script was blocked but not recorded`)
    console.log(`${violations.length === 0 ? 'ok  ' : 'FAIL'} ${name}: ${violations.length} violations; probe recorded ${probe.length}`)
  } finally {
    await browser.close()
  }
}

packAndInstall()
run('pnpm', ['typecheck'], app)
run('pnpm', ['lint'], app)
run('pnpm', ['test'], app)
run('pnpm', ['build'], app)
run('pnpm', ['size'], app)

const failures: string[] = []
const deployHeaders = JSON.parse(readFileSync(`${app}dist-headers/security-headers.json`, 'utf8')) as Record<string, string>
for (const file of ['nginx.conf', 'Caddyfile']) if (!existsSync(`${app}dist-headers/${file}`)) failures.push(`dist-headers/${file} is missing`)

console.log('\nCSP in Chromium')
const server = await serveStatic(`${app}dist`, () => deployHeaders, true)
try {
  await check('built files with dist-headers/security-headers.json', `${server.url}/`, failures)
  console.log('\nThe first picture, before and after the scripts')
  for (const engine of engines) await startInTheDark(engine, `${server.url}/`, failures)
} finally {
  await server.close()
}

// Listen on IPv4 explicitly. In a container "localhost" can mean ::1 to the server and 127.0.0.1 to
// the client. The browsers still open http://localhost.
for (const [name, args, url] of [
  ['vite preview', ['preview', '--host', '127.0.0.1', '--port', '4173'], 'http://localhost:4173/'],
  ['vite dev server', ['--host', '127.0.0.1'], 'http://localhost:5173/'],
] as const) {
  const child = startVite([...args])
  try {
    await waitForServer(url, child)
    await check(name, url, failures)
  } finally {
    child.kill('SIGTERM')
  }
}

if (failures.length > 0) {
  console.error(`\nConsumer check failed:\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('\nThe consumer app installs the tarball and runs under the full CSP with zero violations.')
