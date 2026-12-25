// The `/biome` preset, run for real on a small app. The keys are put together here from invented
// parts, so that neither Biome nor a scan of this repository takes them for real ones.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findSecrets } from '../../../scripts/check-secrets.ts'

const biome = fileURLToPath(new URL('../../../node_modules/@biomejs/biome/bin/biome', import.meta.url))
const falseAlarms = JSON.parse(readFileSync(new URL('./fixtures/biome-preset/false-alarms.json', import.meta.url), 'utf8')) as string[]

// Letters and digits that look random, and are the same in every run.
const LETTERS = ['a', 'b', 'c']
  .map((part) =>
    createHash('sha512')
      .update(part)
      .digest('base64')
      .replace(/[^A-Za-z0-9]/g, ''),
  )
  .join('')
const some = (length: number): string => LETTERS.slice(0, length)
const KEYS: readonly (readonly [string, string])[] = [
  ['a GitHub token', `ghp_${some(36)}`],
  ['a GitHub token of an app', `ghs_${some(36)}`],
  ['a fine-grained GitHub token', `github_pat_${some(22)}_${some(59)}`],
  ['an AWS access key', `AKIA${some(40).toUpperCase().slice(0, 16)}`],
  ['a temporary AWS access key', `ASIA${some(40).toUpperCase().slice(0, 16)}`],
  ['an npm token', `npm_${some(36)}`],
  ['a Google API key', `AIza${some(35)}`],
  ['a Slack token', `xoxb-${10 ** 11}-${some(24)}`],
  ['an Anthropic API key', `sk-ant-api03-${some(90)}`],
  ['a signed token', `eyJ${some(20)}.eyJ${some(30)}.${some(43)}`],
  ['a private key', `-----BEGIN ${'PRIVATE'} KEY-----`],
  ['an RSA private key', `-----BEGIN RSA ${'PRIVATE'} KEY-----`],
]

let app = ''
beforeEach(() => {
  app = mkdtempSync(join(tmpdir(), 'minerva-biome-'))
  const library = join(app, 'node_modules/minerva-ui-lib')
  mkdirSync(library, { recursive: true })
  cpSync(fileURLToPath(new URL('../configs', import.meta.url)), join(library, 'configs'), { recursive: true })
  write('node_modules/minerva-ui-lib/package.json', JSON.stringify({ name: 'minerva-ui-lib', exports: { './biome': './configs/biome-preset.json' } }))
  write('biome.json', JSON.stringify({ extends: ['minerva-ui-lib/biome'], files: { includes: ['**', '!node_modules'] } }))
})
afterEach(() => rmSync(app, { recursive: true }))

function write(file: string, text: string): void {
  mkdirSync(dirname(join(app, file)), { recursive: true })
  writeFileSync(join(app, file), text)
}

/** `file:line rule` for everything Biome reports, each once. */
async function lint(): Promise<string[]> {
  const output = await new Promise<string>((resolve, reject) => {
    execFile(process.execPath, [biome, 'lint', '--reporter=json', '--max-diagnostics=none', '.'], { cwd: app }, (_error, stdout, stderr) =>
      stdout.startsWith('{') ? resolve(stdout) : reject(new Error(`Biome gave no report.\n${stdout}${stderr}`)),
    )
  })
  const { diagnostics } = JSON.parse(output) as { diagnostics: { category: string; location: { path: string; start: { line: number } } }[] }
  return [...new Set(diagnostics.map(({ category, location }) => `${location.path}:${location.start.line} ${category}`))].sort()
}
const lines = (values: readonly string[]): string => values.map((value, i) => `export const v${i} = '${value}'\n`).join('')

describe('secrets', () => {
  it('reports none of the known false alarms', async () => {
    write('src/words.ts', lines(falseAlarms))
    expect(await lint()).toEqual([])
  })

  it('reports every key in a known format', async () => {
    for (const [i, [, key]] of KEYS.entries()) write(`src/key-${i}.ts`, lines([key]))
    const reported = (await lint()).map((line) => line.split(':')[0])
    expect(KEYS.filter((_, i) => !reported.includes(`src/key-${i}.ts`)).map(([kind]) => kind)).toEqual([])
  })

  it('knows the same formats as the scan of the built files', () => {
    expect(KEYS.filter(([, key]) => findSecrets(key).length === 0).map(([kind]) => kind)).toEqual([])
  })

  it('finds a key inside other text, wherever JavaScript allows text', async () => {
    const key = `ghp_${some(36)}`
    write('src/template.ts', `export const a = \`first line\nBearer ${key}\n\``)
    write('src/header.ts', `export const a = { Authorization: "token ${key}" }\n`)
    write('src/name.ts', `export const a = { '${key}': 1 }\n`)
    write('src/attribute.tsx', `export const A = () => <p title="${key}">Text</p>\n`)
    write('src/text.tsx', `export const A = () => <p>Use ${key} here</p>\n`)
    const reported = (await lint()).map((line) => line.split(':')[0])
    expect([...new Set(reported)]).toEqual(['src/attribute.tsx', 'src/header.ts', 'src/name.ts', 'src/template.ts', 'src/text.tsx'])
  })
})

describe('test files', () => {
  const text = `${lines([`ghp_${some(36)}`, ...falseAlarms.slice(0, 1)])}localStorage.clear()\n`

  it.each(['src/a.test.ts', 'src/a.view.test.tsx', 'e2e/a.spec.ts', 'src/home/fixtures/a.ts', 'src/test/setup.ts', 'test/a.ts'])(
    'may hold invented keys and use the browser storage in %s',
    async (file) => {
      write(file, text)
      expect(await lint()).toEqual([])
    },
  )

  it.each(['src/a.ts', 'src/latest/a.ts', 'src/test.ts', 'src/contest/a.ts'])('does not take %s for one', async (file) => {
    write(file, text)
    expect(await lint()).toEqual([`${file}:1 plugin`, `${file}:3 lint/style/noRestrictedGlobals`])
  })

  it('keeps the other security rules', async () => {
    write('src/a.test.ts', 'export const a = eval("1")\n')
    expect(await lint()).toEqual(['src/a.test.ts:1 lint/security/noGlobalEval'])
  })
})

describe('an app with plugins of its own', () => {
  it('still gets the ones of the preset', async () => {
    cpSync(fileURLToPath(new URL('./fixtures/biome-preset/own.grit', import.meta.url)), join(app, 'own.grit'))
    write('biome.json', JSON.stringify({ extends: ['minerva-ui-lib/biome'], plugins: ['./own.grit'], files: { includes: ['src/**'] } }))
    write('src/a.ts', lines([`ghp_${some(36)}`]))
    write('src/b.ts', 'debugMe()\n')
    expect(await lint()).toEqual(['src/a.ts:1 plugin', 'src/b.ts:1 plugin'])
  })
})
