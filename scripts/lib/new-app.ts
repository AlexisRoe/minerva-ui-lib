/*
 * A new app, made with the documented commands (spec section 11). Used by check-init and the evals.
 */
import { execFile } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const root = fileURLToPath(new URL('../../', import.meta.url))
const execute = promisify(execFile)

/** Runs pnpm and prints its output in one piece, because several commands run at the same time. */
export const run = (cwd: string, ...args: string[]): Promise<void> => runTool('pnpm', cwd, ...args)

/** The same for npm and npx. */
export async function runTool(tool: 'pnpm' | 'npm' | 'npx', cwd: string, ...args: string[]): Promise<void> {
  const started = Date.now()
  const { ok, output } = await execute(tool, args, { cwd, maxBuffer: 64 * 1024 * 1024 }).then(
    ({ stdout, stderr }) => ({ ok: true, output: stdout + stderr }),
    (error: { stdout: string; stderr: string }) => ({ ok: false, output: error.stdout + error.stderr }),
  )
  console.log(`\n${basename(cwd)} $ ${tool} ${args.join(' ')}   (${((Date.now() - started) / 1000).toFixed(1)}s)\n${output.trimEnd()}`)
  if (!ok) throw new Error(`"${tool} ${args.join(' ')}" failed in the new ${basename(cwd)}. Its output is above.`)
}

/** Waits for all of them, so no command still runs in a folder that is about to be deleted. */
export async function together(tasks: readonly Promise<unknown>[]): Promise<void> {
  const failed = (await Promise.allSettled(tasks)).filter((result) => result.status === 'rejected')
  if (failed.length > 0) throw new Error(failed.map(({ reason }) => (reason as Error).message).join('\n'))
}

/** Packs the built library into a folder. */
export async function packLibrary(folder: string): Promise<void> {
  if (!existsSync(join(root, 'packages/ui/dist/cli/index.mjs'))) throw new Error('packages/ui/dist is missing. Run: pnpm build')
  await run(root, '--dir', 'packages/ui', 'pack', '--out', join(folder, 'minerva-ui-lib.tgz'))
}

/** Turns an empty folder into an app. The packed library must lie beside it. */
export async function createApp(app: string, profile: 'app' | 'outlook-addin'): Promise<void> {
  mkdirSync(join(app, '.pack'), { recursive: true })
  copyFileSync(join(app, '../minerva-ui-lib.tgz'), join(app, '.pack/minerva-ui-lib.tgz'))
  await run(app, 'init')
  await run(app, 'add', '--save-exact', './.pack/minerva-ui-lib.tgz')
  await run(app, 'exec', 'minerva-ui-lib', 'init', '--profile', profile)
  await run(app, 'clean', '--lockfile')
  // CI freezes the lockfile by default, and init has just added packages.
  await run(app, 'install', '--no-frozen-lockfile')
}

/** The same with npm, and its documented commands. */
export async function createNpmApp(app: string): Promise<void> {
  mkdirSync(join(app, '.pack'), { recursive: true })
  copyFileSync(join(app, '../minerva-ui-lib.tgz'), join(app, '.pack/minerva-ui-lib.tgz'))
  await runTool('npm', app, 'init', '-y')
  await runTool('npm', app, 'install', '--save-exact', './.pack/minerva-ui-lib.tgz')
  await runTool('npx', app, 'minerva-ui-lib', 'init')
  rmSync(join(app, 'node_modules'), { recursive: true })
  rmSync(join(app, 'package-lock.json'))
  await runTool('npm', app, 'install')
}

/** The checks every new app has. */
export const APP_CHECKS = ['typecheck', 'lint', 'test', 'build', 'check:pinned', 'check:minerva'] as const
