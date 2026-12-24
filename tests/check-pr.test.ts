import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { checkBody, checkTitle, REQUIRED_SECTIONS } from '../scripts/check-pr.ts'

const template = readFileSync(new URL('../.github/pull_request_template.md', import.meta.url), 'utf8')
const filled = REQUIRED_SECTIONS.map((name) => `## ${name}\n\nNone\n`).join('\n')

describe('checkTitle', () => {
  it.each([
    'feat(dialog): add confirm and undo',
    'docs: write the README',
    'refactor(nav)!: rename two parts',
    'feat(ui): design review: alert variants',
    'build(deps): bump vite from 8.4.4 to 8.4.5',
  ])('accepts "%s"', (title) => {
    expect(checkTitle(title)).toEqual([])
  })

  it.each([
    ['no type', 'Add a dialog'],
    ['an empty title', ''],
    ['an unknown type', 'feature(dialog): add undo'],
    ['a capital type', 'Feat: add undo'],
    ['no space after the colon', 'feat:add undo'],
    ['no description', 'feat(dialog): '],
    ['two spaces', 'feat:  add undo'],
    ['an empty scope', 'feat(): add undo'],
    ['a full stop', 'feat: add undo.'],
    ['a second line', 'feat: add undo\nrm -rf'],
  ])('refuses %s', (_name, title) => {
    expect(checkTitle(title)).not.toEqual([])
  })
})

describe('checkBody', () => {
  it('accepts a description with every section, "None" included', () => {
    expect(checkBody(filled, template)).toEqual([])
  })

  it('accepts the line endings of the web editor', () => {
    expect(checkBody(filled.replaceAll('\n', '\r\n'), template)).toEqual([])
  })

  it('refuses the untouched template, section by section', () => {
    expect(checkBody(template, template)).toHaveLength(REQUIRED_SECTIONS.length)
  })

  it('refuses an empty description', () => {
    expect(checkBody('', template)).toHaveLength(REQUIRED_SECTIONS.length)
  })

  it('names the section that is missing', () => {
    expect(checkBody(filled.replace('## Proof', '## Evidence'), template)).toEqual(['The section "## Proof" is missing.'])
  })

  it('does not count text inside a comment', () => {
    expect(checkBody(filled.replace('## Risk\n\nNone', '## Risk\n\n<!-- None -->'), template)).toEqual([
      'The section "## Risk" is not filled in. Write "None" if nothing applies.',
    ])
  })

  it('keeps a heading in pasted output inside its section', () => {
    expect(checkBody(filled.replace('## Proof\n\nNone', '## Proof\n\n```\n## Output\nok\n```'), template)).toEqual([])
  })
})
