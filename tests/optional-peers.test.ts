import { globSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ui = fileURLToPath(new URL('../packages/ui/', import.meta.url))
const manifest = JSON.parse(readFileSync(`${ui}package.json`, 'utf8')) as { peerDependenciesMeta: Record<string, { optional?: boolean }> }
const sources = globSync('src/**/*.{ts,tsx}', { cwd: ui }).filter((file) => !/\.test\.tsx?$/.test(file))

/** The files that import something matching the pattern. */
const importing = (pattern: RegExp): string[] => sources.filter((file) => pattern.test(readFileSync(`${ui}${file}`, 'utf8')))

/* An app without the package must be able to import everything outside the one folder that needs it. */
describe.each([
  ['react-router', 'router'],
  ['@tanstack/react-query', 'query'],
])('%s', (name, folder) => {
  it('may be left out by an app', () => {
    expect(manifest.peerDependenciesMeta[name]?.optional).toBe(true)
  })

  it(`is needed for /${folder} only`, () => {
    const users = importing(new RegExp(`from '${name}(/[^']*)?'`))
    expect(users.length).toBeGreaterThan(0)
    expect(users.filter((file) => !file.startsWith(`src/${folder}/`))).toEqual([])
    // Nothing else in the library brings it in through that folder.
    const outside = importing(new RegExp(`from '(\\.\\./)+${folder}/`))
    expect(outside).toEqual([])
  })
})
