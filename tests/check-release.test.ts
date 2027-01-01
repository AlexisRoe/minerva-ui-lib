import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { checkRelease, RELEASE_SECTIONS } from '../scripts/check-release.ts'

const template = readFileSync(new URL('../docs/releases/TEMPLATE.md', import.meta.url), 'utf8')
const notesFor = (version: string): string => `# v${version}: First release\n\n${RELEASE_SECTIONS.map((name) => `## ${name}\n\nNone\n`).join('\n')}`

describe('checkRelease', () => {
  it.each(['0.1.0', '1.2.3', '1.0.0-beta.1'])('accepts %s with complete notes and its tag', (version) => {
    expect(checkRelease({ version, tag: `v${version}`, notes: notesFor(version), template })).toEqual([])
  })

  it('reads the notes below their header', () => {
    const header = '---\ntype: Release Notes\ntitle: "v1.2.3: First release"\n---\n\n'
    expect(checkRelease({ version: '1.2.3', notes: header + notesFor('1.2.3'), template })).toEqual([])
    expect(checkRelease({ version: '1.2.3', notes: header + notesFor('1.2.4'), template })).toHaveLength(1)
  })

  it('needs no notes before the first release', () => {
    expect(checkRelease({ version: '0.0.0', template })).toEqual([])
  })

  it('refuses to release 0.0.0', () => {
    expect(checkRelease({ version: '0.0.0', tag: 'v0.0.0', template })).toHaveLength(1)
  })

  it('refuses a version without notes', () => {
    expect(checkRelease({ version: '0.1.0', template })).toEqual(['docs/releases/v0.1.0.md is missing. Copy docs/releases/TEMPLATE.md.'])
  })

  it.each(['v1.2.4', '1.2.3', 'v1.2.3-beta.1', 'v1.2.3; echo', ''])('refuses the tag "%s" for version 1.2.3', (tag) => {
    expect(checkRelease({ version: '1.2.3', tag, notes: notesFor('1.2.3'), template })).toHaveLength(1)
  })

  it.each(['1.2', 'v1.2.3', '01.2.3', '../1.2.3', '1.2.3-', ''])('refuses "%s" as a version', (version) => {
    expect(checkRelease({ version, template })).toHaveLength(1)
  })

  it('refuses the untouched template: the title, and every section', () => {
    expect(checkRelease({ version: '1.2.3', notes: template, template })).toHaveLength(1 + RELEASE_SECTIONS.length)
  })

  it('refuses the placeholder of the template in the title', () => {
    const notes = notesFor('1.2.3').replace('First release', '<short title>')
    expect(checkRelease({ version: '1.2.3', notes, template })).toEqual([expect.stringContaining('placeholder')])
  })

  it('refuses notes that carry the title of another version', () => {
    expect(checkRelease({ version: '1.2.3', notes: notesFor('1.2.30'), template })).toHaveLength(1)
  })

  it('has every section it asks for in the template', () => {
    for (const name of RELEASE_SECTIONS) expect(template).toContain(`\n## ${name}\n`)
  })
})
