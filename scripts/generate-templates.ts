#!/usr/bin/env node
/*
 * Writes what `minerva-ui-lib init` gives an app and this repository already has, so the two cannot
 * drift apart:
 *
 *   packages/ui/tested-versions.json                     the versions from pnpm-workspace.yaml
 *   packages/ui/templates/app/scripts/check-pinned.mjs   a copy of scripts/check-pinned.mjs
 *
 *   node scripts/generate-templates.ts           write the files
 *   node scripts/generate-templates.ts --check   fail if one is stale (CI)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { TestedVersions } from '../packages/ui/src/cli/init.ts'

const DEPENDENCIES = ['@tanstack/react-query', 'i18next', 'react', 'react-dom', 'react-i18next', 'react-router', 'zustand']
const DEV_DEPENDENCIES = [
  '@biomejs/biome',
  '@tailwindcss/vite',
  '@types/node',
  '@types/react',
  '@types/react-dom',
  '@vitejs/plugin-react',
  '@vitest/browser-playwright',
  'playwright',
  'tailwindcss',
  'typescript',
  'vite',
  'vitest',
]

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

/** The versions of the named packages in the catalog of pnpm-workspace.yaml. */
export function fromCatalog(workspace: string, names: readonly string[]): Record<string, string> {
  const catalog = /^catalog:\n((?: {2}.*\n?)+)/m.exec(workspace)?.[1] ?? ''
  return Object.fromEntries(
    names.map((name) => {
      const line = catalog.split('\n').find((text) =>
        text
          .trim()
          .replace(/^'([^']+)'/, '$1')
          .startsWith(`${name}: `),
      )
      const version = line?.split(': ')[1]?.trim()
      if (!version) throw new Error(`${name} is not in the catalog of pnpm-workspace.yaml.`)
      return [name, version]
    }),
  )
}

function main(): void {
  const workspace = read('pnpm-workspace.yaml')
  const versions: TestedVersions = {
    node: read('.node-version').trim(),
    packageManager: (JSON.parse(read('package.json')) as { packageManager: string }).packageManager,
    dependencies: fromCatalog(workspace, DEPENDENCIES),
    devDependencies: fromCatalog(workspace, DEV_DEPENDENCIES),
  }
  const files: Record<string, string> = {
    'packages/ui/tested-versions.json': `${JSON.stringify(versions, null, 2)}\n`,
    'packages/ui/templates/app/scripts/check-pinned.mjs': read('scripts/check-pinned.mjs'),
  }
  const stale: string[] = []
  for (const [path, text] of Object.entries(files)) {
    let current = ''
    try {
      current = read(path)
    } catch {
      // Not written yet.
    }
    if (current === text) continue
    stale.push(path)
    if (process.argv.includes('--check')) continue
    const target = fileURLToPath(new URL(`../${path}`, import.meta.url))
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, text)
  }
  if (process.argv.includes('--check') && stale.length > 0) {
    console.error(`Stale: ${stale.join(', ')}. Run: pnpm generate`)
    process.exit(1)
  }
  console.log(stale.length === 0 ? 'The app templates are up to date.' : `Wrote ${stale.join(', ')}.`)
}

if (import.meta.main) main()
