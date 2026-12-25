#!/usr/bin/env node
/*
 * The package behind the calendar stays behind it, so that it can be replaced without breaking an
 * app (ADR 0048): one file imports it, nothing else does, and no stylesheet of it is used.
 *
 *   node scripts/check-isolated.ts
 *
 * What was built is checked as well, by scripts/check-package.ts.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The calendar's package, and what it brings along. */
export const PACKAGES = ['react-day-picker', 'date-fns', '@date-fns/tz'] as const
const [ALLOWED] = PACKAGES
/** The one file that may import `ALLOWED`. */
const HOME = 'packages/ui/src/components/calendar.tsx'
/** The one package that may depend on it. */
const HOME_MANIFEST = 'packages/ui/package.json'

/** A file, with its path from the root of the repository or of the package. */
export interface TextFile {
  readonly path: string
  readonly text: string
}

/* `from`, `import` and `require` in code, `@import` in CSS, each with the address behind it. */
const IMPORT = /(?:\bfrom|\bimport|\brequire)\s*(?:\(\s*|url\(\s*)?(?:\/\*.*?\*\/\s*)?(['"`])([^'"`\n]+)\1/g

/** The addresses that belong to one of the packages, with the package. */
function importsOf(text: string): { address: string; name: string }[] {
  return [...text.matchAll(IMPORT)].flatMap(([, , address = '']) => {
    const name = PACKAGES.find((known) => address === known || address.startsWith(`${known}/`))
    return name === undefined ? [] : [{ address, name }]
  })
}

/**
 * Problems in the sources, in words for the person who fixes them.
 * @param files - code, stylesheets and package.json files
 */
export function checkSources(files: readonly TextFile[]): string[] {
  return files.flatMap(({ path, text }) => {
    if (/(^|\/)package\.json$/.test(path)) {
      const manifest = JSON.parse(text) as Record<string, Record<string, string> | undefined>
      const listed = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'].flatMap((field) => Object.keys(manifest[field] ?? {}))
      return PACKAGES.filter((name) => listed.includes(name) && !(path === HOME_MANIFEST && name === ALLOWED)).map(
        (name) => `${path} lists ${name}. Only ${HOME_MANIFEST} may, and only ${ALLOWED}.`,
      )
    }
    return importsOf(text)
      .filter(({ address }) => path !== HOME || address !== ALLOWED)
      .map(({ address }) =>
        path === HOME ? `${path} imports ${address}. It may import ${ALLOWED} itself and nothing below it.` : `${path} imports ${address}. Only ${HOME} may.`,
      )
  })
}

/**
 * Problems in the built package: an app must see neither code nor types of the packages outside the calendar.
 * @param files - the files below `dist/`
 */
export function checkBuilt(files: readonly TextFile[]): string[] {
  return files.flatMap(({ path, text }) => {
    if (path === 'dist/components/calendar.mjs') return []
    return importsOf(text).map(({ address }) => `${path} ${/\.d\.[cm]?ts$/.test(path) ? 'shows types of' : 'imports'} ${address}.`)
  })
}

const SKIP = new Set(['node_modules', '.git', '.claude', 'dist', 'storybook-static', 'coverage', '.pack', 'dist-size'])

/** Every file below a folder that can import something. */
export function readFiles(folder: string, root: string = folder): TextFile[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : readFiles(path, root)
    if (!entry.isFile() || !/(\.([cm]?[jt]sx?|css|mdx|html)|^package\.json)$/.test(entry.name)) return []
    return [{ path: relative(root, path).replaceAll('\\', '/'), text: readFileSync(path, 'utf8') }]
  })
}

if (import.meta.main) {
  const files = readFiles(fileURLToPath(new URL('../', import.meta.url)))
  const problems = checkSources(files)
  if (problems.length > 0) {
    console.error(
      `${problems.join('\n')}\n\nThe calendar's package stays in one file, so that it can be replaced (docs/adr/0048-react-day-picker-in-one-file.md).`,
    )
    process.exitCode = 1
  } else console.log(`${files.length} files read: only ${HOME} imports ${ALLOWED}.`)
}
