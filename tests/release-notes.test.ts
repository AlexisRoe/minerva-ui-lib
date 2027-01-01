import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { releaseText } from '../scripts/release-notes.ts'

const root = new URL('../', import.meta.url)
const script = fileURLToPath(new URL('scripts/release-notes.ts', root))
const run = (...args: string[]): string => execFileSync(process.execPath, [script, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const versions = readdirSync(new URL('docs/releases/', root)).filter((name) => /^v\d.*\.md$/.test(name))

describe('the text of a GitHub release', () => {
  it('is the notes without their header, and nothing else is changed', () => {
    const text = '# v1.2.3: A title\n\n## Summary\n\nWords.\n\n---\n\nMore.\n'
    expect(releaseText(`---\ntype: Release Notes\ntitle: "v1.2.3: A title"\n---\n\n${text}`)).toBe(text)
    expect(releaseText(text), 'notes from before the headers').toBe(text)
  })

  it.each(['---\ntype: Release Notes\n# v1.2.3\n', '---\ntype: Release Notes\n---\n', '', 'Words'])('is never a broken header or nothing: %j', (notes) => {
    expect(() => releaseText(notes)).toThrow('do not start with')
  })

  it.each(versions)('of %s starts with its title', (file) => {
    const text = run(file.replace('.md', ''))
    expect(text.startsWith(`# ${file.replace('.md', '')}`)).toBe(true)
    expect(readFileSync(new URL(`docs/releases/${file}`, root), 'utf8').endsWith(text)).toBe(true)
  })

  it('is that of the package when the workflow is only rehearsed', () => {
    const { version } = JSON.parse(readFileSync(new URL('packages/ui/package.json', root), 'utf8')) as { version: string }
    expect(run()).toMatch(new RegExp(`^# v${version}\\b`))
    expect(run('')).toBe(run())
  })

  it.each(['../README', 'v1.2', 'v9.9.9', '1.0.0'])('refuses %s', (tag) => {
    expect(() => run(tag)).toThrow()
  })
})
