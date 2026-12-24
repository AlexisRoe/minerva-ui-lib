/*
 * `minerva-ui-lib init`: turns an empty project into a Minerva app (spec 11). It makes no network
 * request and writes only inside the project. Every path is checked before the first file is written.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import type { Profile } from './icons.ts'
import { type PackageManager, packageManagerOf, workspaceOf } from './package-manager.ts'
import { prerequisites } from './prerequisites.ts'
import { insideProject, isPinned, type Manifest, readManifest, UsageError, writeInside } from './project.ts'

/** The package folder. The same from `src/cli` and `dist/cli`. */
const PACKAGE = fileURLToPath(new URL('../../', import.meta.url))

/** The line to add by hand when a project has agent instructions already. */
export const AGENT_POINTER = 'For UI work, read node_modules/minerva-ui-lib/docs/agents.md first.'

/** What this release was tested with, from `tested-versions.json`. */
export interface TestedVersions {
  node: string
  packageManager: string
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
}

const SCRIPTS: Readonly<Record<string, string>> = {
  dev: 'vite',
  build: 'vite build',
  preview: 'vite preview',
  typecheck: 'tsc --noEmit -p tsconfig.json && tsc --noEmit -p tsconfig.node.json',
  lint: 'biome ci .',
  format: 'biome check --write .',
  test: 'vitest run',
  'check:pinned': 'node scripts/check-pinned.mjs',
  'check:minerva': 'minerva-ui-lib doctor',
}

/** What `pnpm init` and `npm init` write. It only fails, so it counts as no script. */
const PLACEHOLDER_TEST = /^echo "Error: no test specified" && exit 1$/

/** Templates whose name would mean something to the tools of the library's own repository. */
const RENAMED: Readonly<Record<string, string>> = {
  '_biome.json': 'biome.json',
  _gitignore: '.gitignore',
  _npmrc: '.npmrc',
  '_pnpm-workspace.yaml': 'pnpm-workspace.yaml',
  '_tsconfig.json': 'tsconfig.json',
  '_tsconfig.node.json': 'tsconfig.node.json',
}

/**
 * The file of a new app that holds the safety rules of its package manager.
 * @param manager - the package manager of the app
 */
export const rulesTemplate = (manager: PackageManager): string => readFileSync(join(PACKAGE, 'templates/app', manager.rulesTemplate), 'utf8')

/** The versions this release was tested with. */
export function testedVersions(): TestedVersions {
  return JSON.parse(readFileSync(join(PACKAGE, 'tested-versions.json'), 'utf8')) as TestedVersions
}

/**
 * The project's own instructions for agents, in any spelling. Links count, also broken ones.
 * @param root - the project folder
 */
export function findAgentInstructions(root: string): string[] {
  const names = readdirSync(root)
  const found = names.filter((name) => ['agents.md', 'agent.md', 'claude.md', 'gemini.md'].includes(name.toLowerCase()))
  for (const folder of names.filter((name) => name.toLowerCase() === '.github')) {
    let inside: string[] = []
    try {
      inside = readdirSync(join(root, folder))
    } catch {
      // A file or a broken link with that name holds no instructions.
    }
    found.push(...inside.filter((name) => name.toLowerCase() === 'copilot-instructions.md').map((name) => `${folder}/${name}`))
  }
  return found
}

function filesIn(folder: string, prefix = ''): string[] {
  return readdirSync(join(folder, prefix), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesIn(folder, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`],
  )
}

/** Every file of a new app, by its path in the project. */
function templates(profile: Profile, manager: PackageManager): Map<string, Buffer> {
  const files = new Map<string, Buffer>()
  const app = join(PACKAGE, 'templates/app')
  for (const name of filesIn(app)) {
    if (name.startsWith('vite.config.')) continue
    if (['_npmrc', '_pnpm-workspace.yaml'].includes(name) && name !== manager.rulesTemplate) continue
    files.set(RENAMED[name] ?? name, readFileSync(join(app, name)))
  }
  files.set('vite.config.ts', readFileSync(join(app, profile === 'app' ? 'vite.config.ts' : 'vite.config.outlook-addin.ts')))
  const icons = join(PACKAGE, 'templates/public')
  for (const name of filesIn(icons)) {
    if (profile === 'app' && name.startsWith('icons/outlook-')) continue
    files.set(`public/${name}`, readFileSync(join(icons, name)))
  }
  files.set('.node-version', Buffer.from(`${testedVersions().node}\n`))
  return files
}

/**
 * Adds to package.json what an app needs and it does not have. Nothing the app chose is changed.
 * @param manifest - the app's package.json
 * @param tested - the versions to add
 * @param ownsWorkspace - false if the app is part of a workspace, whose root names the package manager
 * @param manager - the package manager of the app
 * @returns the new package.json, what was added, and advice about versions that are ranges
 */
export function completeManifest(
  manifest: Manifest,
  tested: TestedVersions,
  ownsWorkspace = true,
  manager: 'pnpm' | 'npm' = 'pnpm',
): { manifest: Manifest; added: string[]; advice: string[] } {
  const next: Manifest = structuredClone(manifest)
  const added: string[] = []
  const advice: string[] = []

  // `npm init` writes "commonjs" without being asked. Beside its placeholder test, nobody chose it.
  const untouched = PLACEHOLDER_TEST.test(next.scripts?.test ?? '')
  if (next.type === undefined || (next.type === 'commonjs' && untouched)) {
    next.type = 'module'
    added.push('type')
  }
  // On a Mac, npm would stop at fsevents, a part of Vite. It comes ready-built and needs no script.
  if (ownsWorkspace && manager === 'npm' && next.allowScripts?.fsevents === undefined) {
    next.allowScripts = { ...next.allowScripts, fsevents: false }
    added.push('allowScripts: fsevents may not run its script')
  }
  if (ownsWorkspace && manager === 'pnpm' && next.packageManager === undefined) {
    next.packageManager = tested.packageManager
    added.push('packageManager')
  }
  for (const [name, command] of Object.entries(SCRIPTS)) {
    const current = next.scripts?.[name]
    if (current !== undefined && !PLACEHOLDER_TEST.test(current)) continue
    next.scripts = { ...next.scripts, [name]: command }
    added.push(`script "${name}"`)
  }
  for (const field of ['dependencies', 'devDependencies'] as const) {
    const missing: Record<string, string> = {}
    for (const [name, version] of Object.entries(tested[field])) {
      const current = next.dependencies?.[name] ?? next.devDependencies?.[name] ?? next.optionalDependencies?.[name]
      if (current === undefined) {
        missing[name] = version
        added.push(`${name} ${version}`)
      } else if (!isPinned(current)) advice.push(`${name} is "${current}". Pin the exact version. This release was tested with ${version}.`)
    }
    if (Object.keys(missing).length === 0) continue
    next[field] = Object.fromEntries(Object.entries({ ...next[field], ...missing }).sort(([a], [b]) => (a < b ? -1 : 1)))
  }
  return { manifest: next, added, advice }
}

/**
 * The `init` command.
 * @param args - the arguments after `init`
 * @param root - the project folder
 */
export function init(args: readonly string[], root: string): number {
  const { values } = parseArgs({
    args: [...args],
    options: {
      profile: { type: 'string', default: 'app' },
      'dry-run': { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
    },
  })
  const { profile, force, 'dry-run': dryRun } = values
  if (profile !== 'app' && profile !== 'outlook-addin') throw new UsageError('--profile must be app or outlook-addin.')

  const manager = packageManagerOf(root)
  const report = prerequisites.evaluate(manager.profile)
  if (!report.ready) {
    prerequisites.print(report)
    return 1
  }
  const current = readManifest(root)
  if (!current) throw new Error(`This folder has no package.json. Run "${manager.name} init" first, in the folder of your app.`)

  // An app inside a workspace takes the safety rules from the workspace's root. A pnpm file of its own
  // would cut it off, and npm would ignore one.
  const workspace = workspaceOf(root, manager)
  const files = templates(profile, manager)
  const { rulesFile } = manager
  if (workspace) files.delete(rulesFile)
  const instructions = findAgentInstructions(root)
  if (instructions.length > 0) files.delete('AGENTS.md')

  const written: string[] = []
  const kept: string[] = []
  const byHand: string[] = []
  const write: [string, Buffer | string][] = []
  for (const [name, data] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) {
    // Also for files that stay: a link that leads outside is a reason to stop and look.
    const path = insideProject(root, name)
    const exists = existsSync(path)
    // `pnpm add` creates this file itself when the library is only hours old. Kept as it is, the app
    // would go without the safety rules.
    if (exists && !force && name === rulesFile) {
      const own = readFileSync(path, 'utf8')
      const completed = manager.completeRules(own, data.toString())
      if (!completed) byHand.push(...data.toString().trimEnd().split('\n'))
      if (completed && completed.text !== own) {
        write.push([name, completed.text])
        written.push(`extend    ${name}${completed.added.length > 0 ? `: ${completed.added.join(', ')}` : ''}`)
        continue
      }
    }
    if (exists && (!force || readFileSync(path).equals(data))) kept.push(name)
    else {
      write.push([name, data])
      written.push(`${exists ? 'replace' : 'create '}  ${name}`)
    }
  }
  const { manifest, added, advice } = completeManifest(current, testedVersions(), workspace === undefined, manager.name)
  if (added.length > 0) {
    const path = insideProject(root, 'package.json')
    const indent = /^([ \t]+)"/m.exec(readFileSync(path, 'utf8'))?.[1] ?? '  '
    // Last: if a file cannot be written, package.json does not promise what is not there.
    write.push(['package.json', `${JSON.stringify(manifest, null, indent)}\n`])
  }

  if (!dryRun) for (const [name, data] of write) writeInside(root, name, data)

  const section = (title: string, lines: readonly string[]): void => {
    if (lines.length > 0) console.log(`${title}\n${lines.map((line) => `  ${line}`).join('\n')}\n`)
  }
  if (dryRun) console.log('Dry run: nothing was written.\n')
  section(dryRun ? 'Would write' : 'Wrote', written)
  section(dryRun ? 'Would add to package.json' : 'Added to package.json', added)
  section(force ? 'Unchanged, because they are the same' : 'Kept, because they exist (--force replaces them)', kept)
  section('Pin these versions yourself', advice)
  section(`Could not extend ${rulesFile}. Add what is missing by hand`, byHand)
  if (workspace) section('Left out', [`${rulesFile}: this app belongs to the workspace in ${workspace}`])
  if (instructions.length > 0) section(`Not changed: ${instructions.join(', ')} belongs to your project. Add this line by hand`, [AGENT_POINTER])
  if (profile === 'outlook-addin') {
    section('Outlook add-in', ['Office.js and the add-in manifest are not set up. This profile was not tested inside Outlook yet.'])
  }
  // The first install wrote the lockfile under looser rules. pnpm refuses it if a package in it is
  // younger than three days, and npm keeps that package. In a new app nothing is lost by writing it again.
  const created = (name: string): boolean => written.includes(`create   ${name}`)
  const rules = created(rulesFile) || written.some((line) => line.startsWith('extend '))
  const renew = rules && created('src/main.tsx') && manager.lockfiles.some((file) => existsSync(join(root, file)))
  if (!dryRun)
    section('Next', [
      ...(renew ? [`${manager.renew}   (the lockfile is older than the new safety settings)`] : []),
      manager.install,
      `${manager.exec} playwright install chromium   (for ${manager.run} test)`,
      `${manager.run} dev`,
    ])
  return 0
}
