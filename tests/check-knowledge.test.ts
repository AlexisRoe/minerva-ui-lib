import { describe, expect, it } from 'vitest'
import { checkKnowledge, TYPES, withHeader } from '../scripts/lib/knowledge.ts'

const index = { path: 'index.md', text: '---\nokf_version: "0.3"\ntitle: Docs\n---\n\n# Docs\n\n- [A](a.md): the first\n' }
const page = (header: string, body = '# A\n'): string => `---\n${header}\n---\n\n${body}`
/** The problems of one document, in a folder that is fine otherwise. */
const problems = (text: string, path = 'a.md'): string[] => checkKnowledge('docs', [index, { path, text }])

describe('a document', () => {
  it('needs no more than a type', () => {
    expect(problems(page('type: Guide'))).toEqual([])
  })

  it.each(TYPES)('can be of the type %s', (type) => {
    expect(problems(page(`type: ${type}`))).toEqual([])
  })

  it('may use every field, and keys that the format does not know', () => {
    const header = `type: Guide
title: The \`first\` page
description: What it is about.
tags: [one, two]
status: stable
generated: { by: claude-code/claude-opus-5-6, at: "2027-01-01T12:00:00Z" }
verified:
  - { by: "human:some-one", at: 2027-01-02T08:30:00+01:00 }
  - { by: "process:nightly", at: "2027-01-03" }
stale_after: 2028-02-29
sources:
  - id: okf
    resource: https://okf.md/spec/
    title: "OKF: the specification"
    author: "team:okf"
    last_modified: 2026-12-01
  - resource: every issue of this repository
x-minerva-note: kept`
    expect(problems(page(header, '# The `first` page\n\nA statement.[^okf]\n\n[^okf]: OKF: the specification\n'))).toEqual([])
  })

  it('may have one confirmation without a list', () => {
    expect(problems(page('type: Guide\nverified: { by: "human:someone", at: "2027-01-01" }'))).toEqual([])
  })

  it.each([
    ['no header', '# A\n', 'has no header'],
    ['a header without an end', '---\ntype: Guide\n\n# A\n', 'has no header'],
    ['a header below the title', '# A\n\n---\ntype: Guide\n---\n', 'has no header'],
    ['an empty header', '---\n---\n\n# A\n', 'not a list of keys and values'],
    ['a header that is a sentence', page('just words'), 'not a list of keys and values'],
    ['broken YAML', page('type: Guide\ntitle: one: two'), 'not valid YAML'],
    ['a tab as indent', page('type: Guide\nsources:\n\t- resource: a'), 'not valid YAML'],
    ['a key twice', page('type: Guide\ntype: Spec'), 'not valid YAML'],
    ['a tag of YAML', page('type: Guide\ntitle: !mine A'), 'not valid YAML'],
    ['no type', page('title: A'), 'has no type'],
    ['an empty type', page('type: ""'), 'has no type'],
    ['an unknown type', page('type: guide'), '"guide" is no type'],
    ['a number as type', page('type: 1'), '"1" is no type'],
    ['an unknown status', page('type: Guide\nstatus: accepted'), 'status'],
    ['an empty description', page('type: Guide\ndescription:'), 'description'],
    ['tags that are no list', page('type: Guide\ntags: one, two'), 'tags'],
    ['another title than the page', page('type: Guide\ntitle: B'), 'title'],
  ])('fails with %s', (_name, text, words) => {
    expect(problems(text)).toEqual([expect.stringContaining(words)])
    expect(problems(text)[0]).toMatch(/^docs\/a\.md: /)
  })
})

describe('names and dates', () => {
  it.each(['someone@example.com', 'human:someone@example.com', 'human:Some One', 'human:', 'someone', 'claude-code/', '""'])(
    'refuses %j as the writer',
    (by) => {
      expect(problems(page(`type: Guide\ngenerated: { by: ${JSON.stringify(by)}, at: "2027-01-01" }`))).toHaveLength(1)
      expect(problems(page(`type: Guide\nverified: { by: ${JSON.stringify(by)}, at: "2027-01-01" }`))).toHaveLength(1)
    },
  )

  it('refuses an email address as the author of a source', () => {
    expect(problems(page('type: Guide\nsources: [{ resource: a, author: "a@example.com" }]'))).toEqual([expect.stringContaining('email address')])
  })

  it.each(['yesterday', '2027-13-01', '2027-02-30', '2027-1-1', '2027-01-01T12:00:00', '2027-01-01T25:00:00Z', '2027-01-01 12:00', '01.01.2027'])(
    'refuses %j as a date',
    (date) => {
      for (const header of [
        `generated: { by: a/b, at: "${date}" }`,
        `verified: [{ by: a/b, at: "${date}" }]`,
        `stale_after: "${date}"`,
        `sources: [{ resource: a, last_modified: "${date}" }]`,
      ])
        expect(problems(page(`type: Guide\n${header}`)), header).toEqual([expect.stringContaining('date')])
    },
  )

  it('needs a name in generated, and both in verified', () => {
    expect(problems(page('type: Guide\ngenerated: { at: "2027-01-01" }'))).toHaveLength(1)
    expect(problems(page('type: Guide\ngenerated: someone'))).toHaveLength(1)
    expect(problems(page('type: Guide\nverified: [{ by: a/b }]'))).toHaveLength(1)
  })
})

describe('sources and footnotes', () => {
  const source = 'type: Guide\nsources:\n  - id: okf\n    resource: https://okf.md/'

  it('fails on a footnote without a source', () => {
    expect(problems(page('type: Guide', '# A\n\nText.[^okf]\n\n[^okf]: OKF\n'))).toEqual([expect.stringContaining('[^okf]')])
    expect(problems(page(source, '# A\n\nText.[^other]\n\n[^other]: OKF\n'))).toEqual([expect.stringContaining('[^other]')])
  })

  it('fails on a footnote without its line below, which GitHub shows as plain text', () => {
    expect(problems(page(source, '# A\n\nText.[^okf]\n'))).toEqual([expect.stringContaining('[^okf]:')])
  })

  it('leaves code and comments alone', () => {
    expect(problems(page('type: Guide', '# A\n\n`[^a]` <!-- [^b] -->\n\n```md\n[^c]: C\n```\n'))).toEqual([])
  })

  it('fails on a source without a resource, and on an id that two have', () => {
    expect(problems(page('type: Guide\nsources: [{ id: a }]'))).toHaveLength(1)
    expect(problems(page('type: Guide\nsources: [{ id: a, resource: b }, { id: a, resource: c }]'))).toHaveLength(1)
    expect(problems(page('type: Guide\nsources: [words]'))).toHaveLength(1)
  })
})

describe('a replaced document', () => {
  const files = (superseded: string, status = 'deprecated') =>
    checkKnowledge('docs', [
      index,
      { path: 'adr/a.md', text: page(`type: Decision Record\nstatus: ${status}\nsuperseded_by: ${superseded}`) },
      { path: 'adr/b.md', text: page('type: Decision Record') },
    ])

  it('names the one that counts, from its own folder or from the root', () => {
    expect(files('b.md')).toEqual([])
    expect(files('/adr/b.md')).toEqual([])
    expect(files('c.md')).toEqual([expect.stringContaining('does not exist')])
  })

  it('is deprecated', () => {
    expect(files('b.md', 'stable')).toEqual([expect.stringContaining('deprecated')])
  })
})

describe('templates', () => {
  const text = page('type: Spec\nstatus: draft\n# generated: { by: "human:<GitHub name>", at: "YYYY-MM-DDThh:mm:ssZ" }')

  it('may have gaps, and a copy may not', () => {
    expect(problems(text, 'specs/TEMPLATE.md')).toEqual([])
    expect(problems(text, 'adr/0000-template.md')).toEqual([])
    expect(problems(text, 'specs/0005-new.md')).toEqual([expect.stringContaining('template')])
  })
})

describe('index.md', () => {
  const only = (text: string, path = 'index.md') => checkKnowledge('docs', path === 'index.md' ? [{ path, text }] : [index, { path, text }])

  it('is needed at the root', () => {
    expect(checkKnowledge('docs', [{ path: 'a.md', text: page('type: Guide') }])).toEqual([expect.stringContaining('docs/index.md is missing')])
  })

  it.each([
    ['no header', '# A\n\n- [A](a.md)\n'],
    ['no version', '---\ntitle: A\n---\n# A\n\n- [A](a.md)\n'],
    ['a number as version', '---\nokf_version: 0.3\n---\n# A\n\n- [A](a.md)\n'],
    ['another version', '---\nokf_version: "0.1"\n---\n# A\n\n- [A](a.md)\n'],
    ['broken YAML', '---\nokf_version: "0.3\n---\n# A\n\n- [A](a.md)\n'],
    ['no list', '---\nokf_version: "0.3"\n---\n# A\n\nWords\n'],
    ['a table for a list', '---\nokf_version: "0.3"\n---\n# A\n\n| Page |\n| --- |\n| [A](a.md) |\n'],
    ['entries without a heading', '---\nokf_version: "0.3"\n---\n- [A](a.md)\n'],
  ])('fails at the root with %s', (_name, text) => {
    expect(only(text)).toHaveLength(1)
  })

  it('has no header below the root', () => {
    expect(only('# A\n\n* [A](a.md) - the first\n', 'adr/index.md')).toEqual([])
    expect(only(index.text, 'adr/index.md')).toEqual([expect.stringContaining('no header')])
  })
})

describe('files that are no documents', () => {
  it('have no header', () => {
    for (const path of ['README.md', 'releases/README.md', 'a/SKILL.md', 'picture.png']) expect(problems('# A\n', path), path).toEqual([])
  })
})

describe('withHeader', () => {
  const values = { type: 'Component' as const, title: 'Button', description: 'Starting an action: report an email, undo.' }

  it('adds a header to a page without one', () => {
    expect(withHeader('# Button\n', values)).toBe(
      '---\ntype: Component\ntitle: Button\ndescription: "Starting an action: report an email, undo."\n---\n\n# Button\n',
    )
  })

  it('changes nothing the second time', () => {
    const once = withHeader('# Button\n\n---\n', values)
    expect(withHeader(once, values)).toBe(once)
  })

  it('replaces only its own keys, and keeps the others as they are written', () => {
    const before =
      '---\ntitle: Old\ngenerated: { by: a/b,   at: "2027-01-01" }\ndescription: >-\n  Two\n  lines\nsources:\n  - id: x\n    title: Kept\n    resource: y\n---\n\n# Button\n'
    expect(withHeader(before, values)).toBe(
      '---\ntype: Component\ntitle: Button\ndescription: "Starting an action: report an email, undo."\ngenerated: { by: a/b,   at: "2027-01-01" }\nsources:\n  - id: x\n    title: Kept\n    resource: y\n---\n\n# Button\n',
    )
  })

  it('writes long and strange words on one line that can be read again', () => {
    const description = `${'"Quoted" words, `code` and # more. '.repeat(8)}end`
    const page = withHeader('# Button\n', { ...values, description })
    expect(page.split('\n')).toHaveLength(8)
    expect(problems(page.replace('title: Button', 'title: Button\nstatus: stable'))).toEqual([])
  })
})
