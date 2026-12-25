import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const script = fileURLToPath(new URL('../scripts/check-pinned.mjs', import.meta.url))

describe('the lockfile that check:pinned asks for', () => {
  let folder: string
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'minerva-pinned-'))
  })
  afterEach(() => rmSync(folder, { recursive: true, force: true }))

  it.each([
    ['pnpm by default', {}, [], 'pnpm-lock.yaml is missing'],
    ["npm's, if the app has npm's settings", {}, ['.npmrc'], 'package-lock.json is missing'],
    ["npm's is enough", {}, ['.npmrc', 'package-lock.json'], undefined],
    ["pnpm's, if package.json names pnpm", { packageManager: 'pnpm@12.30.1' }, ['package-lock.json'], 'pnpm-lock.yaml is missing'],
    ["pnpm's, if the app has pnpm's settings", {}, ['pnpm-workspace.yaml', 'package-lock.json'], 'pnpm-lock.yaml is missing'],
    ["npm's, if package.json names npm", { packageManager: 'npm@11.21.3' }, ['pnpm-lock.yaml'], 'package-lock.json is missing'],
  ])('is %s', (_name, manifest, files, problem) => {
    writeFileSync(join(folder, 'package.json'), JSON.stringify(manifest))
    for (const file of files) writeFileSync(join(folder, file), '')
    const { status, stderr } = spawnSync(process.execPath, [script, folder], { encoding: 'utf8' })
    expect(status).toBe(problem ? 1 : 0)
    if (problem) expect(stderr).toContain(problem)
  })
})

describe('the actions that check:pinned accepts', () => {
  let folder: string
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'minerva-pinned-'))
    mkdirSync(join(folder, '.github/workflows'), { recursive: true })
  })
  afterEach(() => rmSync(folder, { recursive: true, force: true }))

  const check = (uses: string) => {
    writeFileSync(join(folder, '.github/workflows/ci.yml'), `jobs:\n  a:\n    steps:\n      - uses: ${uses}\n`)
    return spawnSync(process.execPath, [script, folder], { encoding: 'utf8' })
  }

  it.each([
    ['a full commit', `actions/checkout@${'a1'.repeat(20)} # v7.0.1`],
    ['a file of this repository', './.github/actions/setup'],
    ['a file of this repository at the running commit', '$/.github/actions/setup'],
  ])('include %s', (_name, uses) => {
    expect(check(uses)).toMatchObject({ status: 0, stderr: '' })
  })

  it.each(['actions/checkout@v7', 'actions/checkout', '$/.github/actions/setup@v1', '$/', '$actions/checkout@main', 'evil/$/action@main'])(
    'refuse %s',
    (uses) => {
      const { status, stderr } = check(uses)
      expect(status).toBe(1)
      expect(stderr).toContain(`line 4 uses ${uses}, not a full commit SHA`)
    },
  )
})
