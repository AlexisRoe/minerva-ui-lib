#!/usr/bin/env node
/*
 * The npm package holds exactly the files listed in packages/ui/package-files.txt, so nothing slips
 * in or out unseen (spec section 12). Run `pnpm build` first.
 *
 *   pnpm check:package                 packs the built library and checks it
 *   pnpm check:package <file.tgz>      checks this tarball
 *   pnpm check:package --write         packs, and writes the list. Read its diff before you commit
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { packLibrary } from './lib/new-app.ts'

const REQUIRED = ['LICENSE', 'README.md', 'THIRD-PARTY-NOTICES.md', 'package.json']
/** npm runs these in the app that installs the package. */
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall', 'prepare']
const FORBIDDEN: readonly (readonly [RegExp, string])[] = [
  [/\.stories\./, 'a story'],
  // The test that init writes into a new app is the one exception.
  [/^(?!templates\/app\/).*\.test\./, 'a test'],
  [/^(assets|src|tests)\//, 'a source of this repository'],
  [/\.map$/, 'a source map'],
  [/(^|\/)(\.env|\.npmrc)/, 'a file that may hold a secret'],
]

/** What a tarball contains. */
export interface PackedPackage {
  /** Paths inside the package, such as `dist/lib/cn.mjs`. */
  readonly files: readonly string[]
  /** The packed package.json, after pnpm replaced `catalog:`. */
  readonly manifest: { readonly scripts?: Record<string, string>; readonly dependencies?: Record<string, string> }
}

/**
 * Problems of a packed package, in words for the person who fixes them.
 * @param packed - what the tarball contains
 * @param expected - the paths from package-files.txt
 */
export function checkPackage({ files, manifest }: PackedPackage, expected: readonly string[]): string[] {
  const problems: string[] = []
  for (const file of files.filter((name) => !expected.includes(name))) problems.push(`${file} is new in the package.`)
  for (const file of expected.filter((name) => !files.includes(name))) problems.push(`${file} is missing from the package.`)
  for (const file of REQUIRED.filter((name) => !files.includes(name))) problems.push(`${file} must be in every release.`)
  for (const file of files) {
    for (const [pattern, what] of FORBIDDEN) if (pattern.test(file)) problems.push(`${file} is ${what} and must not be published.`)
  }
  for (const name of INSTALL_SCRIPTS) {
    if (manifest.scripts?.[name] !== undefined) problems.push(`package.json has the script "${name}". The package must not run code when it is installed.`)
  }
  for (const [name, version] of Object.entries(manifest.dependencies ?? {})) {
    if (!/^\d+\.\d+\.\d+$/.test(version)) problems.push(`The dependency ${name} is "${version}", not an exact version.`)
  }
  return problems
}

/** Reads a tarball without unpacking it. */
export function readTarball(path: string): PackedPackage {
  const tar = (...args: string[]): string => execFileSync('tar', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  const files = tar('-tzf', path)
    .split(/\r?\n/)
    .filter((line) => line !== '' && !line.endsWith('/'))
    .map((line) => line.replace(/^package\//, ''))
    .sort()
  return { files, manifest: JSON.parse(tar('-xzOf', path, 'package/package.json')) as PackedPackage['manifest'] }
}

if (import.meta.main) {
  const list = fileURLToPath(new URL('../packages/ui/package-files.txt', import.meta.url))
  const argument = process.argv[2]
  const write = argument === '--write'
  let folder: string | undefined
  try {
    let tarball = argument
    if (tarball === undefined || write) {
      folder = mkdtempSync(join(tmpdir(), 'minerva-package-'))
      await packLibrary(folder)
      tarball = join(folder, 'minerva-ui-lib.tgz')
    }
    const packed = readTarball(tarball)
    if (write) writeFileSync(list, `${packed.files.join('\n')}\n`)
    const problems = checkPackage(packed, readFileSync(list, 'utf8').trimEnd().split('\n'))
    if (problems.length > 0) {
      console.error(`${problems.join('\n')}\n\nIs the change to the list of files intended? Run: pnpm check:package --write`)
      process.exitCode = 1
    } else console.log(`The package holds the ${packed.files.length} files it should, and no install script.`)
  } finally {
    if (folder !== undefined) rmSync(folder, { recursive: true, force: true })
  }
}
