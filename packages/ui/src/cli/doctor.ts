/*
 * `minerva-ui-lib doctor`: looks for problems in an app and changes nothing (spec 11). It exits with
 * 1 if there is one, so an app can run it in CI. Every message says what is wrong, why it matters and
 * what to do.
 */
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import type { UserConfig } from 'vite'
import type { HeaderProfile } from '../headers/index.ts'
import { AGENT_POINTER, findAgentInstructions, rulesTemplate } from './init.ts'
import { findOldNames } from './old-names.ts'
import { hasLockfile, type PackageManager, packageManagerOf, workspaceOf } from './package-manager.ts'
import { prerequisites } from './prerequisites.ts'
import { findUp, isPinned, type Manifest, readManifest } from './project.ts'

/** One thing doctor looked at. A note never makes it fail. */
export interface Finding {
  level: 'ok' | 'note' | 'problem'
  /** What was looked at, or what is wrong and why it matters. */
  message: string
  /** What to do. */
  fix?: string
}

const ok = (message: string): Finding => ({ level: 'ok', message })
const note = (message: string, fix: string): Finding => ({ level: 'note', message, fix })
const problem = (message: string, fix: string): Finding => ({ level: 'problem', message, fix })
/** The problems, or one line that says all is well. */
const orOk = (found: Finding[], message: string): Finding[] => (found.length > 0 ? found : [ok(message)])

const allDependencies = (manifest: Manifest): Record<string, string> => ({
  ...manifest.optionalDependencies,
  ...manifest.devDependencies,
  ...manifest.dependencies,
})

/**
 * Whether a version fits a range such as `^19.2.7`, the only kind this library uses for its peers.
 * @param version - an exact version
 * @param range - a caret range
 */
export function fitsCaret(version: string, range: string): boolean {
  const [have, want] = [version, range].map((text) => /^\^?(\d+)\.(\d+)\.(\d+)(-)?/.exec(text))
  if (!have || !want || !range.startsWith('^')) return false
  // A pre-release comes before its release, and a caret range does not include it.
  if (have[4]) return false
  const [a, b] = [have, want].map((match) => match.slice(1, 4).map(Number)) as [number[], number[]]
  // Everything up to the first number that is not zero must be the same.
  const fixed = b.findIndex((part) => part > 0)
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return i > (fixed === -1 ? 2 : fixed) && (a[i] ?? 0) > (b[i] ?? 0)
  }
  return true
}

/** The real folder of a package, as Node.js finds it from another folder. */
function packageFolder(from: string, name: string): string | undefined {
  const folder = findUp(from, join('node_modules', name, 'package.json'))
  return folder && realpathSync(join(folder, 'node_modules', name))
}

/** Peers: present, inside the tested range, and exactly one copy of what must be shared. */
function checkVersions(root: string, app: Manifest, library: Manifest, libraryFolder: string, manager: PackageManager): Finding[] {
  const found: Finding[] = []
  const declared = allDependencies(app)
  for (const [name, range] of Object.entries(library.peerDependencies ?? {})) {
    if (declared[name] === undefined) {
      if (library.peerDependenciesMeta?.[name]?.optional) continue
      found.push(problem(`${name} is not in package.json, so the app cannot import it.`, `${manager.add} ${name}, with a version in ${range}`))
      continue
    }
    const folder = packageFolder(root, name)
    const version = folder && readManifest(folder)?.version
    if (!version) found.push(problem(`${name} is not installed.`, manager.install))
    else if (!fitsCaret(version, range)) {
      found.push(problem(`${name} ${version} is outside ${range}, the versions this library works with.`, `Install a version in ${range}`))
    }
  }
  const users = ['react-dom', 'react-router', 'react-i18next', '@tanstack/react-query', 'zustand']
  for (const name of ['react', 'i18next']) {
    const folders = [root, libraryFolder, ...users.flatMap((user) => packageFolder(root, user) ?? [])]
    const copies = new Set(folders.flatMap((folder) => packageFolder(folder, name) ?? []))
    if (copies.size > 1) {
      const versions = [...copies].map((folder) => readManifest(folder)?.version).join(' and ')
      found.push(
        problem(
          `${name} is installed ${copies.size} times (${versions}). Hooks and texts then fail, because each copy has its own state.`,
          `Run "${manager.why} ${name}", bring all packages to one version, and run "${manager.dedupe}"`,
        ),
      )
    }
  }
  return orOk(found, 'The shared packages fit this library, one copy each')
}

function checkPins(root: string, app: Manifest, manager: PackageManager): Finding[] {
  const loose = Object.entries(allDependencies(app)).filter(([, version]) => !isPinned(version))
  const found = loose.map(([name, version]) =>
    problem(`${name} is "${version}". An update could arrive without anybody deciding it.`, `Write the exact version. New packages: ${manager.add} ${name}`),
  )
  if (!hasLockfile(root, manager)) {
    // init before 0.2.0 named pnpm in every app, also in one that uses npm.
    const mixed = manager.name === 'pnpm' && existsSync(join(root, 'package-lock.json'))
    const fix = `${manager.install}, and commit the file${mixed ? '. If this app uses npm: remove "packageManager" from package.json, and run init again' : ''}`
    found.push(problem(`${manager.lockfiles[0]} is missing. It pins everything your dependencies bring along.`, fix))
  }
  if (allDependencies(app)['minerva-ui'] !== undefined) {
    found.push(
      problem('package.json lists "minerva-ui". That is a package of somebody else.', `${manager.remove} minerva-ui. This library is called minerva-ui-lib`),
    )
  }
  return orOk(found, 'Every version is exact, and there is a lockfile')
}

/** The safety rules of the package manager, from the app's own file or the one of its workspace. */
function checkInstallRules(root: string, manager: PackageManager): Finding[] {
  const file = manager.rulesFile
  // pnpm takes the nearest file. npm takes only the one of the workspace.
  const own = manager.name === 'pnpm' && existsSync(join(root, file)) ? root : (workspaceOf(root, manager) ?? root)
  const path = join(own, file)
  const exists = existsSync(path)
  const missing = manager.weakRules(exists ? readFileSync(path, 'utf8') : '', rulesTemplate(manager))
  if (missing.length === 0) return [ok(`${manager.name}'s safety rules are on`)]
  return [
    problem(
      `${exists ? path : file} lacks or weakens ${missing.map((line) => line.split(/[:=]/)[0]).join(', ')}. A hostile package could get in more easily.`,
      `Write each on a line of its own: ${missing.join('; ')}`,
    ),
  ]
}

/** Files the app wrote, by their path in the project. */
function sources(root: string, folder = 'src'): string[] {
  const path = join(root, folder)
  if (!existsSync(path)) return []
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const name = `${folder}/${entry.name}`
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sources(root, name)
    return entry.isFile() && /\.(css|[cm]?[jt]sx?)$/.test(entry.name) ? [name] : []
  })
}

function checkStyles(files: ReadonlyMap<string, string>): Finding[] {
  const imported = [...files].some(([, text]) =>
    /(?:@import\s+(?:url\(\s*)?|\bimport\s+)["']minerva-ui-lib\/styles\.css["']/.test(text.replace(/\/\*[\s\S]*?\*\//g, '')),
  )
  return imported
    ? [ok('The styles are imported')]
    : [
        problem(
          'No file in src/ imports the styles, so components have no colours, sizes or fonts.',
          "Add to src/app.css: @import 'minerva-ui-lib/styles.css'; (docs/guides/installing.md)",
        ),
      ]
}

/** Names from before 1.0.0. The app builds with them and looks wrong, and nothing else says so. */
async function checkOldNames(root: string, files: ReadonlyMap<string, string>): Promise<Finding[]> {
  const page = join(root, 'index.html')
  const pages: [string, string][] = existsSync(page) ? [['index.html', readFileSync(page, 'utf8')]] : []
  const { found, unreadable } = await findOldNames(new Map([...pages, ...files]))
  return [
    ...unreadable.map((file) => note(`${file} cannot be read as code, so nobody looked for old names in it.`, 'Correct the file, and run this again')),
    ...orOk(
      found.map(({ file, line, name, reason, fix }) => problem(`${file}:${line} uses ${name}. ${reason}`, fix)),
      'No names from before 1.0.0',
    ),
  ]
}

/** Loads the app's own Vite configuration, as every Vite command does, and looks at the result. */
async function checkHeaders(root: string): Promise<Finding[]> {
  const file = ['ts', 'mts', 'js', 'mjs'].map((ending) => join(root, `vite.config.${ending}`)).find(existsSync)
  const use = 'Use defineMinervaConfig from minerva-ui-lib/vite (docs/guides/installing.md)'
  if (!file) return [problem('There is no vite.config.ts, so the app runs without the security headers.', use)]
  let config: UserConfig
  try {
    const { default: exported } = (await import(pathToFileURL(file).href)) as { default: unknown }
    config = (await (typeof exported === 'function' ? exported({ command: 'serve', mode: 'development', isPreview: false }) : exported)) as UserConfig
  } catch (error) {
    const wrongType = /import statement outside a module/.test((error as Error).message)
    return [
      problem(
        `The Vite configuration does not load: ${(error as Error).message.split('\n')[0]}`,
        wrongType ? 'Write "type": "module" into package.json' : 'Correct vite.config.ts, and run this again',
      ),
    ]
  }
  // Imported here, because it needs Vite, which a broken project may not have.
  const { findWeakeningOverrides } = await import('../vite/index.ts')
  const plugins = (await Promise.all([config.plugins ?? []].flat(3))).flat() as unknown[]
  const security = plugins.find((plugin) => typeof plugin === 'object' && plugin !== null && 'name' in plugin && plugin.name === 'minerva:security')
  if (!security) return [problem('vite.config.ts does not set the security headers, so an injected script would run.', use)]
  return orOk(
    findWeakeningOverrides(config, (security as { api?: { profile?: HeaderProfile } }).api?.profile).map((setting) =>
      problem(`vite.config.ts changes ${setting}. This weakens a protection.`, 'Remove it from "overrides"'),
    ),
    'The security headers are complete',
  )
}

/** JSON as Biome reads it: with comments and trailing commas. */
function parseJsonc(text: string): unknown {
  const string = '"(?:\\\\.|[^"\\\\])*"'
  const plain = text.replace(new RegExp(`(${string})|//[^\\n]*|/\\*[\\s\\S]*?\\*/`, 'g'), (_match, kept?: string) => kept ?? '')
  return JSON.parse(plain.replace(new RegExp(`(${string})|,(?=\\s*[}\\]])`, 'g'), (_match, kept?: string) => kept ?? ''))
}

type Json = Record<string, unknown>
const object = (value: unknown): Json => (typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : {})
const levelOf = (rule: unknown): unknown => (typeof rule === 'object' ? object(rule).level : rule)

/** Security rules that a Biome configuration switches off or turns into a warning. */
export function weakenedRules(config: unknown): string[] {
  const found: string[] = []
  const look = (part: Json, where: string): void => {
    const linter = object(part.linter)
    if (linter.enabled === false) found.push(`${where}linter.enabled`)
    const rules = object(linter.rules)
    if (rules.preset === 'none' || rules.recommended === false) found.push(`${where}linter.rules.${rules.preset === 'none' ? 'preset' : 'recommended'}`)
    const weak = (level: unknown): boolean => ['off', 'warn', 'info'].includes(String(level))
    for (const group of ['security', 'style']) {
      if (group === 'security' && weak(rules[group])) found.push(`${where}security`)
      for (const [name, rule] of Object.entries(object(rules[group]))) {
        const guarded = group === 'security' || ['noRestrictedGlobals', 'noRestrictedImports'].includes(name)
        if (guarded && weak(levelOf(rule))) found.push(`${where}${group}/${name}`)
      }
    }
  }
  const root = object(config)
  look(root, '')
  for (const [index, part] of (Array.isArray(root.overrides) ? root.overrides : []).entries()) look(object(part), `overrides[${index}] `)
  return found
}

function checkRules(root: string, files: ReadonlyMap<string, string>): Finding[] {
  const found: Finding[] = []
  const name = ['biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc'].find((file) => existsSync(join(root, file)))
  if (!name)
    found.push(problem('There is no biome.json, so nothing stops unsafe code such as raw HTML.', 'Create one with { "extends": ["minerva-ui-lib/biome"] }'))
  else {
    let config: unknown
    try {
      config = parseJsonc(readFileSync(join(root, name), 'utf8'))
    } catch (error) {
      found.push(problem(`${name} cannot be read: ${(error as Error).message}`, 'Correct the file'))
    }
    if (config !== undefined) {
      if (![object(config).extends].flat().includes('minerva-ui-lib/biome'))
        found.push(problem(`${name} does not extend the library's rules, so nothing stops unsafe code.`, 'Add "extends": ["minerva-ui-lib/biome"]'))
      for (const rule of weakenedRules(config))
        found.push(problem(`${name} weakens ${rule}. The rule keeps hostile content from becoming code.`, 'Remove the setting and correct the code it reports'))
    }
  }
  for (const [file, text] of files) {
    for (const [, rule = ''] of text.matchAll(
      /biome-ignore(?:-all|-start)?\s+lint(?:\/(security(?:\/\w+)?|style\/noRestricted(?:Globals|Imports)|plugin(?:\/[\w-]+)?))?(?=[\s:(])/g,
    )) {
      const what = rule === '' ? 'every lint rule' : rule
      found.push(problem(`${file} ignores ${what}. The rule keeps secrets and hostile content out of the code.`, 'Remove the comment and correct the code'))
    }
  }
  return orOk(found, 'The security rules are on')
}

/** The `<link>` tags for the icons, and the files they name. */
function checkIcons(root: string, manager: PackageManager): Finding[] {
  const page = join(root, 'index.html')
  if (!existsSync(page)) return [problem('There is no index.html, so the app has no page and no icons.', `${manager.exec} minerva-ui-lib init`)]
  const html = readFileSync(page, 'utf8')
  // Comments are matched too, so that a tag inside one is not. An open comment hides the rest, as in a browser.
  const tags = [...html.matchAll(/<!--[\s\S]*?(?:-->|$)|<link\b[^>]*>/gi)].map(([text]) => text).filter((text) => !text.startsWith('<!--'))
  const links = tags.map((tag) => ({
    rel: /\srel\s*=\s*["']?([^"'>]+)/i.exec(tag)?.[1]?.toLowerCase().trim().split(/\s+/) ?? [],
    href: /\shref\s*=\s*["']?([^"'\s>]+)/i.exec(tag)?.[1] ?? '',
  }))
  const found: Finding[] = []
  for (const rel of ['icon', 'apple-touch-icon', 'manifest']) {
    const matching = links.filter((link) => link.rel.includes(rel))
    if (matching.length === 0)
      found.push(problem(`index.html has no <link rel="${rel}">, so browsers show a blank icon.`, 'See docs/guides/installing.md for the tags'))
    for (const { href } of matching) {
      const file = href.split(/[?#]/)[0] ?? ''
      if (!/^\/(?!\/)/.test(file)) continue
      if (!existsSync(join(root, 'public', file)))
        found.push(problem(`public${file} is missing, but index.html links to it.`, `${manager.exec} minerva-ui-lib icons --master <your logo.svg>`))
    }
  }
  return orOk(found, 'The icons are there')
}

function checkAgentPointer(root: string): Finding[] {
  const files = findAgentInstructions(root)
  const points = files.some((file) => existsSync(join(root, file)) && readFileSync(join(root, file), 'utf8').includes('minerva-ui-lib/docs/agents.md'))
  return points
    ? [ok('Agents are pointed to the documentation')]
    : [note('No instructions for agents point to the documentation of this library.', `Add this line to AGENTS.md: ${AGENT_POINTER}`)]
}

/**
 * Looks at an app without changing it.
 * @param root - the project folder
 */
export async function diagnose(root: string): Promise<Finding[]> {
  const app = readManifest(root)
  if (!app) return [problem('This folder has no package.json.', 'Run this in the folder of your app')]
  const found: Finding[] = []
  const manager = packageManagerOf(root)
  const report = prerequisites.evaluate(manager.profile)
  for (const { name, status, found: version, wanted, message, fix } of report.results) {
    if (status === 'missing' || status === 'outdated') found.push(problem(`${name} is ${version ?? 'not installed'}, needed is ${wanted}.`, fix ?? ''))
    else if (status === 'warning') found.push(note(`${name} is ${version}. ${message}.`, fix ?? ''))
  }
  if (report.ready) found.push(ok(`Node.js, ${manager.name} and git are ready`))

  found.push(...checkPins(root, app, manager), ...checkInstallRules(root, manager))
  const libraryFolder = packageFolder(root, 'minerva-ui-lib')
  const library = libraryFolder && readManifest(libraryFolder)
  if (allDependencies(app)['minerva-ui-lib'] === undefined || !library) {
    found.push(problem('minerva-ui-lib is not installed in this app.', `${manager.add} minerva-ui-lib`))
  } else found.push(...checkVersions(root, app, library, libraryFolder, manager))

  const files = new Map(sources(root).map((file) => [file, readFileSync(join(root, file), 'utf8')]))
  found.push(...checkStyles(files), ...(await checkOldNames(root, files)), ...(await checkHeaders(root)))
  found.push(...checkRules(root, files), ...checkIcons(root, manager), ...checkAgentPointer(root))
  return found
}

/**
 * The `doctor` command.
 * @param args - the arguments after `doctor`
 * @param root - the project folder
 */
export async function doctor(args: readonly string[], root: string): Promise<number> {
  const { values } = parseArgs({ args: [...args], options: { json: { type: 'boolean', default: false } } })
  const findings = await diagnose(root)
  const problems = findings.filter(({ level }) => level === 'problem').length
  if (values.json) console.log(JSON.stringify({ healthy: problems === 0, findings }, null, 2))
  else {
    const label = { ok: 'OK      ', note: 'NOTE    ', problem: 'PROBLEM ' }
    for (const { level, message, fix } of findings) console.log(`${label[level]}  ${message}${fix ? `\n          Fix: ${fix}` : ''}`)
    const docs = `Documentation: ${join('node_modules', 'minerva-ui-lib', 'docs')}`
    console.log(problems === 0 ? '\nNo problems found.' : `\n${problems} ${problems === 1 ? 'problem' : 'problems'} found. ${docs}`)
  }
  return problems === 0 ? 0 : 1
}
