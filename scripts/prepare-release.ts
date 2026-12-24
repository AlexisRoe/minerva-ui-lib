#!/usr/bin/env node
/*
 * Collects the files of a release in one folder: the tarball, its checksum and the list of what it
 * brings along (SBOM, CycloneDX). Takes the tarball that `pnpm check:consumer` packed and tested,
 * so what people install is what was checked. Run `pnpm verify` first.
 *
 *   pnpm prepare:release <new folder>
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkPackage, readTarball } from './check-package.ts'

/** The parts of a CycloneDX file that we check. */
export interface Sbom {
  readonly metadata?: { readonly component?: { readonly name?: string; readonly version?: string } }
  readonly components?: readonly { readonly group?: string; readonly name: string; readonly version?: string }[]
}

/** What the tarball's own package.json says. */
export interface ReleasedManifest {
  readonly name: string
  readonly version: string
  readonly dependencies?: Record<string, string>
}

/** Problems of an SBOM: it must describe this package, with each dependency in its exact version. */
export function checkSbom(sbom: Sbom, { name, version, dependencies = {} }: ReleasedManifest): string[] {
  const problems: string[] = []
  const subject = sbom.metadata?.component
  if (subject?.name !== name || subject.version !== version) {
    problems.push(`The SBOM describes ${subject?.name}@${subject?.version}, not ${name}@${version}.`)
  }
  const listed = new Set((sbom.components ?? []).map((part) => `${part.group ? `${part.group}/` : ''}${part.name}@${part.version}`))
  for (const [dependency, wanted] of Object.entries(dependencies)) {
    if (!listed.has(`${dependency}@${wanted}`)) problems.push(`The SBOM does not list ${dependency}@${wanted}.`)
  }
  return problems
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const tested = join(root, 'apps/consumer/.pack/minerva-ui-lib.tgz')
  const [target] = process.argv.slice(2)
  if (target === undefined) throw new Error('Name a new folder: pnpm prepare:release <folder>')
  if (existsSync(target)) throw new Error(`${target} exists already. Name a new folder.`)
  if (!existsSync(tested)) throw new Error('There is no tested tarball. Run: pnpm verify')

  const packed = readTarball(tested)
  const manifest = packed.manifest as ReleasedManifest
  const source = JSON.parse(readFileSync(join(root, 'packages/ui/package.json'), 'utf8')) as ReleasedManifest
  const problems = checkPackage(packed, readFileSync(join(root, 'packages/ui/package-files.txt'), 'utf8').trimEnd().split('\n'))
  if (manifest.version !== source.version) problems.push(`The tested tarball is ${manifest.version}, but the source is ${source.version}. Run: pnpm verify`)

  const folder = resolve(target)
  mkdirSync(folder, { recursive: true })
  const name = `${manifest.name}-${manifest.version}`
  copyFileSync(tested, join(folder, `${name}.tgz`))
  const sha256 = createHash('sha256')
    .update(readFileSync(join(folder, `${name}.tgz`)))
    .digest('hex')
  writeFileSync(join(folder, `${name}.tgz.sha256`), `${sha256}  ${name}.tgz\n`)

  const sbomFile = join(folder, `${name}.cdx.json`)
  execFileSync('pnpm', ['--filter', manifest.name, 'sbom', '--prod', '--exclude-peers', '--sbom-format', 'cyclonedx', '--out', sbomFile], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  problems.push(...checkSbom(JSON.parse(readFileSync(sbomFile, 'utf8')) as Sbom, manifest))

  if (problems.length > 0) {
    console.error(problems.join('\n'))
    process.exitCode = 1
  } else {
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sha256=${sha256}\n`)
    console.log(`${name}.tgz is ready in ${folder}\nsha256 ${sha256}`)
  }
}
