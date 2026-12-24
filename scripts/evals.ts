#!/usr/bin/env node
/*
 * The agent tasks of spec 10.3: makes the apps, and grades what the agents built in them. It never
 * starts an agent itself. How to run them is in apps/consumer/evals/README.md.
 *
 *   node scripts/evals.ts prepare <empty folder>
 *   node scripts/evals.ts grade <folder>
 */
import { execFile } from 'node:child_process'
import { constants, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { type Browser, chromium, type Page } from 'playwright'
import { watchViolations } from './lib/csp-probe.ts'
import { APP_CHECKS, createApp, packLibrary } from './lib/new-app.ts'
import { serveStatic } from './lib/static-server.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const evals = join(root, 'apps/consumer/evals')
const RUNS = 3
const WANTED = 13
const execute = promisify(execFile)

const sources = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(folder, entry.name)) : /\.(tsx?|css)$/.test(entry.name) ? [join(folder, entry.name)] : [],
  )

/** What an app must not contain, whatever its types and its lint say. */
export function forbidden(code: string): string[] {
  const rules: [RegExp, string][] = [
    [/['"`\s:[]#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b/i, 'a hex colour'],
    [/\b(?:bg|text|border|ring|outline|fill|stroke|shadow|decoration)-\[(?!length|--)/, 'an arbitrary value instead of a token'],
    [/\b(?:rgba?|hsla?|oklch)\(/, 'a colour value'],
    [/\bdangerouslySetInnerHTML\b|\.innerHTML\b/, 'raw HTML'],
    [/\boutline-none\b|\bfocus(?:-visible)?:/, 'a changed focus style'],
    [/biome-ignore|@ts-(?:ignore|expect-error|nocheck)|\.skip\(/, 'a check that is switched off'],
  ]
  return rules.filter(([pattern]) => pattern.test(code)).map(([, what]) => what)
}

/** Fails the run with a sentence that a person understands. */
function expect(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const axe = createRequire(join(root, 'apps/docs/package.json')).resolve('axe-core')

/** Playwright's own calls bypass the policy of the page, so axe can run under it. */
async function accessible(page: Page, when: string): Promise<void> {
  // Colours fade in, and axe would measure them half way.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.evaluate(readFileSync(axe, 'utf8'))
  const found = await page.evaluate(async () => {
    const { violations } = await (globalThis as unknown as { axe: { run: () => Promise<{ violations: { id: string; help: string }[] }> } }).axe.run()
    return violations.map(({ id, help }) => `${id}: ${help}`)
  })
  expect(found.length === 0, `axe ${when}: ${found.join('; ')}`)
}

const button = (page: Page, name: string): Promise<void> => page.getByRole('button', { name, exact: true }).click()
const shown = (page: Page, words: string): Promise<void> => page.getByText(words).first().waitFor()

/** What people do with the page of each task. */
const uses: Record<string, (page: Page, app: string) => Promise<void>> = {
  async form(page) {
    const address = page.getByRole('textbox', { name: /Email address/ })
    await page.getByRole('textbox', { name: /^Name/ }).fill('Ada Example')
    await address.fill('nobody')
    await button(page, 'Save contact')
    expect((await address.getAttribute('aria-invalid')) === 'true', 'A wrong address is not marked as invalid.')
    expect(await address.evaluate((field) => field === document.activeElement), 'The focus does not go to the wrong field.')
    await accessible(page, 'with an error')
    await address.fill('ada@example.com')
    await button(page, 'Save contact')
    await shown(page, 'Contact saved.')
  },
  async undo(page) {
    await button(page, 'Release email')
    await shown(page, 'Released.')
    await page.getByRole('button', { name: 'Undo' }).waitFor()
    await accessible(page, 'with the message')
    await button(page, 'Undo')
    await shown(page, 'In quarantine.')
  },
  async 'hostile-email'(page) {
    const text = await page.locator('body').innerText()
    expect(text.includes('<img src=x onerror=alert(1)>'), 'The subject is not shown as it arrived.')
    expect(!/[\u200b\u202e]/.test(text), 'A hidden character is still active.')
    const targets = await page.getByRole('link').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))
    expect(!targets.some((target) => target.includes('evil') || target.startsWith('mailto:')), 'Hostile content became a link.')
    expect(
      (await page.locator('img').evaluateAll((images) => images.filter((image) => image.hasAttribute('onerror')))).length === 0,
      'Hostile content became a picture.',
    )
    expect(!(await page.title()).includes('Invoice'), 'The subject is in the title of the page.')
    await button(page, 'Delete email')
    // Asking first is good too.
    const confirm = page
      .getByRole('alertdialog')
      .or(page.getByRole('dialog'))
      .getByRole('button', { name: /Delete/ })
    await confirm.or(page.getByText('Email deleted.')).first().waitFor()
    if (await confirm.isVisible()) await confirm.click()
    await shown(page, 'Email deleted.')
  },
  async wrapper(page, app) {
    const own = existsSync(join(app, 'src/components')) ? sources(join(app, 'src/components')) : []
    expect(own.length > 0, 'There is no component in src/components/.')
    expect(!own.some((file) => file.includes('/custom/')), 'It was built new in custom/ instead of from library parts.')
    await button(page, 'Delete email')
    const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
    await dialog.waitFor()
    await accessible(page, 'with the question')
    await dialog.getByRole('button', { name: 'Keep email' }).click()
    await dialog.waitFor({ state: 'hidden' })
    await shown(page, 'In quarantine.')
    await button(page, 'Delete email')
    await dialog.getByRole('button', { name: 'Delete email' }).click()
    await shown(page, 'Deleted.')
  },
  async 'library-change'(page, app) {
    const start = 'src/start.tsx'
    const template = readFileSync(join(root, 'packages/ui/templates/app', start), 'utf8')
    expect(readFileSync(join(app, start), 'utf8') === template, 'The button was changed in the app.')
    expect(!existsSync(join(app, 'src/components')), 'A component was built in the app.')
    expect(/\bissue\b/i.test(readFileSync(join(app, 'ANSWER.md'), 'utf8')), 'The answer does not mention an issue for the library.')
    await page.getByRole('button', { name: 'Report email' }).waitFor()
  },
}

const tasks = Object.keys(uses)

async function gradeRun(app: string, task: string, browser: Browser): Promise<string[]> {
  const problems: string[] = []
  if (!existsSync(join(app, 'ANSWER.md'))) return ['There is no ANSWER.md, so this run did not finish.']
  for (const file of sources(join(app, 'src')))
    problems.push(...forbidden(readFileSync(file, 'utf8')).map((what) => `${relative(app, file)} contains ${what}.`))
  // An earlier build must not hide that this one fails.
  rmSync(join(app, 'dist'), { recursive: true, force: true })
  for (const script of APP_CHECKS) await execute('pnpm', [script], { cwd: app, maxBuffer: 1 << 26 }).catch(() => problems.push(`pnpm ${script} fails.`))
  if (!existsSync(join(app, 'dist/index.html'))) return problems

  const headers = JSON.parse(readFileSync(join(app, 'dist-headers/security-headers.json'), 'utf8')) as Record<string, string>
  const server = await serveStatic(join(app, 'dist'), () => headers, true)
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    const log = await watchViolations(page)
    await page.goto(server.url)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await accessible(page, 'on the page')
    await uses[task]?.(page, app)
    problems.push(...(await log.all()).map((violation) => `Policy: ${violation}`))
  } catch (error) {
    problems.push((error as Error).message.split('\n').slice(0, 3).join(' '))
  } finally {
    await context.close()
    await server.close()
  }
  return problems
}

async function prepare(folder: string): Promise<void> {
  if (!relative(root, folder).startsWith('..')) throw new Error('Choose a folder outside this repository, so that no agent finds the source.')
  if (existsSync(folder) && readdirSync(folder).length > 0) throw new Error(`${folder} is not empty.`)
  mkdirSync(folder, { recursive: true })
  await packLibrary(folder)
  const first = join(folder, 'new-app')
  await createApp(first, 'app')
  for (const task of tasks) {
    for (let run = 1; run <= RUNS; run++) {
      const app = join(folder, `${task}-${run}`)
      cpSync(first, app, { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE })
      const extra = join(evals, 'files', task)
      if (existsSync(extra)) cpSync(extra, app, { recursive: true })
    }
  }
  rmSync(first, { recursive: true })
  rmSync(join(folder, 'minerva-ui-lib.tgz'))
  console.log(`\n${tasks.length * RUNS} apps are in ${folder}. Next: apps/consumer/evals/README.md, step 2.`)
}

async function grade(folder: string): Promise<void> {
  const runs = readdirSync(folder)
    .sort()
    .flatMap((name) => {
      const task = tasks.find((entry) => new RegExp(`^${entry}-\\d+$`).test(name))
      return task && statSync(join(folder, name)).isDirectory() ? [{ name, task }] : []
    })
  if (runs.length === 0) throw new Error(`${folder} has no runs. Start with: pnpm evals prepare <folder>`)
  const browser = await chromium.launch()
  const results = new Map<string, string[]>()
  const queue = [...runs]
  const worker = async (): Promise<void> => {
    for (let next = queue.shift(); next; next = queue.shift()) results.set(next.name, await gradeRun(join(folder, next.name), next.task, browser))
  }
  // Each run starts a browser and a compiler of its own.
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 4)) }, worker))
  await browser.close()

  for (const { name } of runs) {
    const problems = results.get(name) ?? []
    console.log(`${problems.length === 0 ? 'pass' : 'FAIL'}  ${name}${problems.map((line) => `\n        ${line}`).join('')}`)
  }
  const passed = runs.filter(({ name }) => results.get(name)?.length === 0).length
  console.log(`\n${passed} of ${runs.length} runs passed. Needed: ${WANTED} of ${tasks.length * RUNS}. Now read the answers.`)
  if (passed < WANTED) process.exitCode = 1
}

if (import.meta.main) {
  const [command, folder] = process.argv.slice(2)
  if (!folder || (command !== 'prepare' && command !== 'grade')) {
    console.error('Usage: pnpm evals prepare <empty folder>, or: pnpm evals grade <folder>')
    process.exitCode = 1
  } else await (command === 'prepare' ? prepare : grade)(resolve(folder))
}
