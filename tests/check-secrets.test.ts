import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findSecrets, scanFolder } from '../scripts/check-secrets.ts'

const x = (length: number): string => 'aB3'.repeat(length).slice(0, length)
// Put together here, so that no scanner takes this file for a leak.
const samples: readonly (readonly [string, string])[] = [
  ['a private key', ['-----BEGIN', 'RSA PRIVATE', 'KEY-----'].join(' ')],
  ['a private key', ['-----BEGIN', 'PRIVATE', 'KEY-----'].join(' ')],
  ['an npm token', `npm_${x(36)}`],
  ['a GitHub token', `ghp_${x(36)}`],
  ['a GitHub token', `github_pat_${x(82)}`],
  ['an AWS access key', `AKIA${'A1'.repeat(8)}`],
  ['a Google API key', `AIza${x(35)}`],
  ['a Slack token', `xoxb-${x(24)}`],
  ['an Anthropic API key', `sk-ant-${x(40)}`],
  ['a signed token (JWT)', `eyJ${x(20)}.eyJ${x(20)}.${x(43)}`],
]

describe('findSecrets', () => {
  it.each(samples)('finds %s in minified code', (kind, secret) => {
    expect(findSecrets(`const a="${secret}",b=1`)).toEqual([kind])
  })

  it.each(['npm_config_registry', 'sk-ant-', 'eyJ', `sha256-${createHash('sha256').update('a script').digest('base64')}`, 'VITE_API_TOKEN'])(
    'leaves "%s" alone',
    (text) => {
      expect(findSecrets(text)).toEqual([])
    },
  )
})

describe('scanFolder', () => {
  let folder: string
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'minerva-secrets-'))
  })
  afterEach(() => rmSync(folder, { recursive: true, force: true }))

  it('names the file and the kind, never the secret', () => {
    const secret = `npm_${x(36)}`
    mkdirSync(join(folder, 'assets'))
    writeFileSync(join(folder, 'assets/app.js'), `const token="${secret}"`)
    writeFileSync(join(folder, 'index.html'), '<p>Hello</p>')
    const { files, problems } = scanFolder(folder)
    expect(files).toBe(2)
    expect(problems).toEqual([expect.stringMatching(/^assets.app\.js contains an npm token\.$/)])
    expect(problems.join()).not.toContain(secret)
  })

  it('fails if there is nothing to check', () => {
    expect(() => scanFolder(folder)).toThrow('empty')
    expect(() => scanFolder(join(folder, 'missing'))).toThrow('does not exist')
  })
})
