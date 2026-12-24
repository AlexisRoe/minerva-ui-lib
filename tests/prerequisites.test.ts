// Spec section 11.1: the minimum versions in check-prerequisites.cjs must match engines and
// devEngines, so the hint people get and the version pnpm enforces cannot drift apart.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const { NEEDS } = require('../packages/ui/bin/check-prerequisites.cjs') as { NEEDS: Record<string, { min: string }> }

type Manifest = {
  engines?: { node?: string }
  devEngines?: { runtime?: { name: string; version: string }; packageManager?: { name: string; version: string } }
}
const read = (path: string): Manifest => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as Manifest

const root = read('../package.json')
const library = read('../packages/ui/package.json')

describe('prerequisite minimums', () => {
  it('match engines.node in the root and in the published package', () => {
    expect(root.engines?.node).toBe(`>=${NEEDS.node?.min}`)
    expect(library.engines?.node).toBe(`>=${NEEDS.node?.min}`)
  })

  it('match devEngines in the root', () => {
    expect(root.devEngines?.runtime).toMatchObject({ name: 'node', version: `>=${NEEDS.node?.min}` })
    expect(root.devEngines?.packageManager).toMatchObject({ name: 'pnpm', version: `>=${NEEDS.pnpm?.min}` })
  })

  it('accept the exact pnpm and Node versions this repository pins', () => {
    const { atLeast, parse } = require('../packages/ui/bin/check-prerequisites.cjs') as {
      atLeast: (a: unknown, b: unknown) => boolean
      parse: (text: string) => unknown
    }
    const pinnedPnpm = (root as { packageManager?: string }).packageManager?.split('@')[1] ?? ''
    const pinnedNode = readFileSync(new URL('../.node-version', import.meta.url), 'utf8').trim()
    expect(atLeast(parse(pinnedPnpm), parse(NEEDS.pnpm?.min ?? ''))).toBe(true)
    expect(atLeast(parse(pinnedNode), parse(NEEDS.node?.min ?? ''))).toBe(true)
  })
})

/*
 * The check on other computers (spec 11.1): a preload script changes what Node.js says about itself,
 * and PATH holds only the tools a test puts there.
 */
describe('minerva-ui-lib check', () => {
  let folder: string
  beforeEach(() => {
    folder = realpathSync(mkdtempSync(join(tmpdir(), 'minerva-check-')))
  })
  afterEach(() => rmSync(folder, { recursive: true, force: true }))

  interface Computer {
    node?: string
    pnpm?: string
    npm?: string
    git?: string
    /** Where Node.js is installed, below the test's folder. */
    path?: string
    env?: Record<string, string>
  }
  const GOOD = { node: '26.13.0', pnpm: '12.11.0', git: '2.50.0' }

  function run(computer: Computer, args: string[] = ['check', '--json']): { status: number | null; stdout: string; stderr: string } {
    const bin = join(folder, 'bin')
    mkdirSync(bin)
    for (const tool of ['pnpm', 'npm', 'git'] as const) {
      const version = computer[tool]
      if (version === undefined) continue
      if (process.platform === 'win32') writeFileSync(join(bin, `${tool}.cmd`), `@echo ${version}\r\n`)
      else writeFileSync(join(bin, tool), `#!/bin/sh\necho "${tool} version ${version}"\n`, { mode: 0o755 })
    }
    const node = join(folder, computer.path ?? 'node')
    mkdirSync(dirname(node), { recursive: true })
    writeFileSync(node, '')
    const preload = join(folder, 'preload.cjs')
    writeFileSync(
      preload,
      `Object.defineProperty(process, 'version', { value: 'v${computer.node}' }); Object.defineProperty(process, 'execPath', { value: ${JSON.stringify(node)} })`,
    )
    const command = fileURLToPath(new URL('../packages/ui/bin/minerva-ui-lib.cjs', import.meta.url))
    const system = process.platform === 'win32' ? { SystemRoot: process.env.SystemRoot, ComSpec: process.env.ComSpec, PATHEXT: process.env.PATHEXT } : {}
    return spawnSync(process.execPath, ['--require', preload, command, ...args], {
      cwd: folder,
      encoding: 'utf8',
      env: { ...system, PATH: bin, ...computer.env } as NodeJS.ProcessEnv,
    })
  }
  const status = (output: string): Record<string, string> => {
    const { results } = JSON.parse(output) as { results: { name: string; status: string }[] }
    return Object.fromEntries(results.map((result) => [result.name, result.status]))
  }

  it('is ready with everything there, in an empty folder', () => {
    const { status: code, stdout } = run(GOOD)
    expect(code).toBe(0)
    expect(JSON.parse(stdout)).toMatchObject({ ready: true })
    expect(status(stdout)).toEqual({ node: 'ok', pnpm: 'ok', git: 'ok', sharp: 'optional' })
  })

  it.each([
    ['Node.js 10', { node: '10.24.1' }, { node: 'outdated' }, 1],
    ['Node.js 14', { node: '14.21.3' }, { node: 'outdated' }, 1],
    ['Node.js 24', { node: '24.15.0' }, { node: 'outdated' }, 1],
    ['a pre-release of the minimum', { node: '26.0.0-rc.1' }, { node: 'outdated' }, 1],
    ['a pre-release of a later version', { node: '27.0.0-nightly' }, { node: 'warning' }, 0],
    ['the minimum', { node: '26.0.0', pnpm: '12.0.0' }, { node: 'warning', pnpm: 'warning' }, 0],
    ['an old pnpm', { pnpm: '10.2.0' }, { pnpm: 'outdated' }, 1],
    ['no pnpm', { pnpm: undefined }, { pnpm: 'missing' }, 1],
    ['no git', { git: undefined }, { git: 'missing' }, 1],
  ])('judges %s', (_name, computer, expected, code) => {
    const result = run({ ...GOOD, ...computer } as Computer)
    expect(status(result.stdout)).toMatchObject(expected)
    expect(result.status).toBe(code)
  })

  describe('for an app that uses npm', () => {
    beforeEach(() => writeFileSync(join(folder, 'package-lock.json'), '{}'))

    it('asks for npm, and not for pnpm', () => {
      const { status: code, stdout } = run({ node: GOOD.node, git: GOOD.git, npm: '11.17.0' })
      expect(code).toBe(0)
      expect(status(stdout)).toEqual({ node: 'ok', npm: 'ok', git: 'ok', sharp: 'optional' })
      expect(stdout).toContain('npm install -D --save-exact sharp')
    })

    it('refuses an npm that ignores some of the safety rules', () => {
      const { status: code, stdout } = run({ ...GOOD, npm: '11.16.0' })
      expect(code).toBe(1)
      expect(status(stdout)).toMatchObject({ npm: 'outdated' })
    })

    it('still asks for pnpm if package.json names it', () => {
      writeFileSync(join(folder, 'package.json'), '{ "packageManager": "pnpm@12.30.1" }')
      expect(status(run(GOOD).stdout)).toHaveProperty('pnpm', 'ok')
    })
  })

  it.each([
    ['nvm', 'nvm install 26'],
    ['fnm', 'fnm install 26'],
    ['volta', 'volta install node@26'],
    ['mise', 'mise use --global node@26'],
    ['asdf', 'asdf install nodejs latest:26'],
  ])('suggests %s to people who use it', (manager, hint) => {
    expect(run({ ...GOOD, node: '24.0.0', path: `.${manager}/versions/node` }, ['check']).stdout).toContain(hint)
  })

  it('stops the other commands on an old Node.js, and says what to do', () => {
    const { status: code, stdout, stderr } = run({ ...GOOD, node: '14.21.3' }, ['init'])
    expect(code).toBe(1)
    expect(stdout).toContain('TOO OLD   node')
    expect(stderr).toBe('')
    expect(existsSync(join(folder, 'package.json'))).toBe(false)
  })

  it('ends with 2 when it is called the wrong way', () => {
    expect(run(GOOD, ['check', '--what']).status).toBe(2)
  })
})
