import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { completeRules, weakRules } from './pnpm-rules.ts'

const TEMPLATE = readFileSync(new URL('../../templates/app/_pnpm-workspace.yaml', import.meta.url), 'utf8')
const ALL = ['saveExact', 'minimumReleaseAge', 'blockExoticSubdeps', 'strictDepBuilds', 'trustPolicy', 'minimumReleaseAgeExclude']
/** What `pnpm add` leaves behind when the library is younger than pnpm's own limit. */
const FROM_PNPM = 'minimumReleaseAgeExclude:\n  - minerva-ui-lib@0.1.0\n'

describe('completing pnpm-workspace.yaml', () => {
  it('adds every rule to the file that pnpm add wrote, and lets in later versions of the library too', () => {
    const { text, added } = completeRules(FROM_PNPM, TEMPLATE) ?? {}
    expect(added).toEqual(ALL.slice(0, -1))
    expect(text).toMatch(/^minimumReleaseAgeExclude:\n {2}- minerva-ui-lib\n\n# Added by minerva-ui-lib/)
    expect(text).toContain('\nminimumReleaseAge: 4320 # minutes')
    expect(weakRules(text ?? '', TEMPLATE)).toEqual([])
  })

  it('keeps what the app set, its comments and its other lists', () => {
    const own = '# ours\npackages:\n- apps/*\n"minimumReleaseAge": 60\nminimumReleaseAgeExclude:\n  - \'left-pad@1.3.0\' # advisory\noverrides:\n  a: 1.0.0\n'
    const { text, added } = completeRules(own, TEMPLATE) ?? {}
    expect(text?.startsWith(own)).toBe(true)
    expect(added).toEqual(['saveExact', 'blockExoticSubdeps', 'strictDepBuilds', 'trustPolicy'])
  })

  it('takes a commented or an indented setting for none', () => {
    expect(completeRules('# trustPolicy: no-downgrade\ncatalog:\n  trustPolicy: 1.0.0\n', TEMPLATE)?.added).toContain('trustPolicy')
  })

  it('changes nothing the second time, nor in a new app', () => {
    const once = completeRules(FROM_PNPM, TEMPLATE)?.text ?? ''
    for (const text of [once, TEMPLATE]) expect(completeRules(text, TEMPLATE)).toEqual({ text, added: [] })
  })

  it.each([
    ['no line break at its end', 'saveExact: true', '\n'],
    ['Windows line endings', 'saveExact: true\r\nminimumReleaseAgeExclude:\r\n  - "minerva-ui-lib@0.1.0"\r\n', '\r\n'],
  ])('works with %s', (_name, own, end) => {
    const { text = '' } = completeRules(own, TEMPLATE) ?? {}
    expect(text.split(end)).toContain('trustPolicy: no-downgrade')
    expect(text.split(end)).toContain('  - minerva-ui-lib')
    expect(text.replaceAll(end, '')).not.toMatch(/[\r\n]/)
    expect(weakRules(text, TEMPLATE)).toEqual([])
  })

  it('fills an empty file', () => {
    expect(completeRules('\n', TEMPLATE)?.added).toEqual(ALL)
  })

  it.each([
    ['braces', '{ saveExact: true }\n'],
    ['a document marker', '---\nsaveExact: true\n'],
    ['a second document', 'saveExact: true\n---\na: 1\n'],
    ['everything indented', '  saveExact: true\n'],
  ])('does not touch a file with %s', (_name, own) => {
    expect(completeRules(own, TEMPLATE)).toBeUndefined()
  })
})

describe('looking for weak rules', () => {
  const weak = (from: string, to: string): string[] => weakRules(TEMPLATE.replace(from, to), TEMPLATE)

  it('finds none in a new app, and every one in what pnpm add wrote', () => {
    expect(weakRules(TEMPLATE, TEMPLATE)).toEqual([])
    expect(weakRules(FROM_PNPM, TEMPLATE)).toEqual([
      'minimumReleaseAge: 4320',
      'blockExoticSubdeps: true',
      'strictDepBuilds: true',
      'trustPolicy: no-downgrade',
    ])
  })

  it('finds a rule that is off, shorter or commented out', () => {
    expect(weak('strictDepBuilds: true', 'strictDepBuilds: false')).toEqual(['strictDepBuilds: true'])
    expect(weak('4320', '0')).toEqual(['minimumReleaseAge: 4320'])
    expect(weak('4320', '# 4320')).toEqual(['minimumReleaseAge: 4320'])
    expect(weak('trustPolicy', '# trustPolicy')).toEqual(['trustPolicy: no-downgrade'])
  })

  it('accepts a longer wait, and quotes', () => {
    expect(weak('4320', '10080')).toEqual([])
    expect(weak('no-downgrade', "'no-downgrade' # ours")).toEqual([])
  })
})
