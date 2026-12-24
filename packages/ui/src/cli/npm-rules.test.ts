import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { completeNpmrc, weakNpmrc } from './npm-rules.ts'

const TEMPLATE = readFileSync(new URL('../../templates/app/_npmrc', import.meta.url), 'utf8')
const ALL = ['save-exact', 'min-release-age', 'min-release-age-exclude', 'allow-git', 'allow-remote', 'strict-allow-scripts']

describe('completing .npmrc', () => {
  it('fills an empty file', () => {
    const { text = '', added } = completeNpmrc('', TEMPLATE) ?? {}
    expect(added).toEqual(ALL)
    expect(text).toContain('\nmin-release-age-exclude[]=minerva-ui-lib\n')
    expect(weakNpmrc(text, TEMPLATE)).toEqual([])
  })

  it('keeps every line of the app, and takes a comment for no setting', () => {
    const own = '; ours\nregistry = https://registry.example.com/\n# allow-git=none\nallow-remote=none\nmin-release-age-exclude[]=ours'
    const { text, added } = completeNpmrc(own, TEMPLATE) ?? {}
    expect(text?.startsWith(`${own}\n\n# Added`)).toBe(true)
    expect(added).toEqual(['save-exact', 'min-release-age', 'allow-git', 'strict-allow-scripts'])
  })

  it('changes nothing the second time, nor in a new app', () => {
    const once = completeNpmrc('a=1\n', TEMPLATE)?.text ?? ''
    for (const text of [once, TEMPLATE]) expect(completeNpmrc(text, TEMPLATE)).toEqual({ text, added: [] })
  })

  it('keeps Windows line endings', () => {
    expect(completeNpmrc('a=1\r\n', TEMPLATE)?.text.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/)
  })

  it('does not touch a file with sections', () => {
    expect(completeNpmrc('[a]\nb=1\n', TEMPLATE)).toBeUndefined()
  })
})

describe('looking for weak rules', () => {
  const weak = (...lines: string[]): string[] => weakNpmrc(`${TEMPLATE}${lines.join('\n')}\n`, TEMPLATE)

  it('finds every one in an empty file', () => {
    expect(weakNpmrc('', TEMPLATE)).toEqual(['min-release-age=3', 'allow-git=root', 'allow-remote=root', 'strict-allow-scripts=true'])
  })

  it.each([
    ['min-release-age=2', 'min-release-age=3'],
    ['min-release-age=null', 'min-release-age=3'],
    ['allow-git=all', 'allow-git=root'],
    ['strict-allow-scripts=false', 'strict-allow-scripts=true'],
    ['dangerously-allow-all-scripts=true', 'strict-allow-scripts=true'],
  ])('finds "%s", also after a good line', (line, expected) => {
    expect(weak(line)).toEqual([expected])
  })

  it('accepts what is stricter, and other ways to write it', () => {
    expect(weak('min-release-age = "7"', 'allow-git=none', 'allow-remote = none', 'strict-allow-scripts')).toEqual([])
    expect(weak('strict-allow-scripts=false', 'ignore-scripts=true')).toEqual([])
  })
})
