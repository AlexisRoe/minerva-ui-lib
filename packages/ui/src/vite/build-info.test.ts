import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, createLogger, createServer, type InlineConfig } from 'vite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type BuildInfoSources, readGitCommit, repositoryAddress, resolveBuildInfo } from './build-info.ts'
import { defineMinervaConfig, type MinervaConfigOptions } from './index.ts'

const SHA = '510f390'.padEnd(40, 'a')
const REPOSITORY = 'https://github.com/example/app'

const resolveWith = (changes: Partial<BuildInfoSources> = {}) =>
  resolveBuildInfo({
    environment: {},
    packageJson: JSON.stringify({ version: '0.17.0' }),
    now: new Date('2026-12-06T20:31:05.123Z'),
    readCommit: () => SHA,
    repository: REPOSITORY,
    ...changes,
  })

describe('resolveBuildInfo', () => {
  it('records the version, the short commit, its address and the time', () => {
    expect(resolveWith()).toEqual({
      version: '0.17.0',
      commit: '510f390',
      commitUrl: 'https://github.com/example/app/commit/510f390',
      builtAt: '2026-12-06 20:31 UTC',
    })
  })

  it('takes the commit from Cloudflare first, then from GitHub, then from git', () => {
    const readCommit = vi.fn(() => `${SHA}\n`)
    expect(resolveWith({ environment: { WORKERS_CI_COMMIT_SHA: 'abcdef0'.repeat(2), GITHUB_SHA: SHA }, readCommit }).commit).toBe('abcdef0')
    expect(resolveWith({ environment: { GITHUB_SHA: SHA.toUpperCase() }, readCommit }).commit).toBe('510f390')
    expect(readCommit).not.toHaveBeenCalled()
    expect(resolveWith({ readCommit }).commit).toBe('510f390')
  })

  it('takes the long hashes of a SHA-256 repository', () => {
    expect(resolveWith({ readCommit: () => 'a'.repeat(64) }).commit).toBe('aaaaaaa')
  })

  it.each([
    ['no git', undefined],
    ['an empty value', ''],
    ['a hash that is too short', 'abc12'],
    ['a hash that is too long', 'a'.repeat(65)],
    ['other letters', 'zzzzzzzz'],
    ['markup', '<img src=x onerror=alert(1)>'],
    ['a command', 'abcdef0; rm -rf /'],
    ['a second line', 'abcdef0\nabcdef0'],
    ['a path', '../../abcdef0'],
  ])('says unknown and links nowhere with %s as the commit', (_, value) => {
    const info = resolveWith({ environment: { WORKERS_CI_COMMIT_SHA: value, GITHUB_SHA: value }, readCommit: () => value })
    expect([info.commit, info.commitUrl]).toEqual(['unknown', null])
  })

  it.each([
    ['no package.json', undefined],
    ['broken JSON', '{'],
    ['null', 'null'],
    ['no version', '{}'],
    ['a number', '{"version":17}'],
    ['markup', JSON.stringify({ version: '<script>' })],
    ['markup behind a version', JSON.stringify({ version: '1.0.0-<b>' })],
    ['a second line', JSON.stringify({ version: '1.0.0\n2.0.0' })],
    ['a range', JSON.stringify({ version: '^1.0.0' })],
  ])('says unknown for the version with %s', (_, packageJson) => {
    expect(resolveWith({ packageJson }).version).toBe('unknown')
  })

  it.each(['1.0.0-rc.1', '1.0.0+build.5', '1.0.0-rc.1+build.5'])('takes the version %s', (version) => {
    expect(resolveWith({ packageJson: JSON.stringify({ version }) }).version).toBe(version)
  })

  it('says unknown for a clock that is wrong', () => {
    expect(resolveWith({ now: new Date(Number.NaN) }).builtAt).toBe('unknown')
  })

  it('has no address without a repository', () => {
    expect(resolveWith({ repository: undefined })).toMatchObject({ commit: '510f390', commitUrl: null })
  })
})

describe('repositoryAddress', () => {
  it.each([
    [REPOSITORY, REPOSITORY],
    [`${REPOSITORY}/`, REPOSITORY],
    [`${REPOSITORY}.git`, REPOSITORY],
    ['https://git.example.com:8443/team/app', 'https://git.example.com:8443/team/app'],
  ])('takes %s', (value, expected) => {
    expect(repositoryAddress(value)).toBe(expected)
  })

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)//https://github.com/example/app',
    'data:text/html,<b>app</b>',
    'http://github.com/example/app',
    '//github.com/example/app',
    'git@github.com:example/app.git',
    'git+https://github.com/example/app.git',
    'https://token@github.com/example/app',
    `https://name:${'word'}@example.com/app`,
    'https://github.com/example/app?token=abc',
    'https://github.com/example/app#part',
    'https://github.com',
    'https://',
    '',
  ])('refuses %j', (value) => {
    expect(repositoryAddress(value)).toBeNull()
    expect(resolveWith({ repository: value }).commitUrl).toBeNull()
  })
})

describe('an app that is built', () => {
  const hook = fileURLToPath(new URL('../hooks/use-build-info.ts', import.meta.url))
  let app = ''

  beforeEach(() => {
    app = mkdtempSync(join(tmpdir(), 'minerva-build-info-'))
    vi.stubEnv('WORKERS_CI_COMMIT_SHA', undefined)
    vi.stubEnv('GITHUB_SHA', SHA)
    writeFileSync(join(app, 'package.json'), JSON.stringify({ version: '1.2.3', private: true, author: 'nobody-else-sees-this' }))
    writeFileSync(join(app, 'index.html'), '<!doctype html><title>Test</title><script type="module" src="/main.ts"></script>')
    writeFileSync(join(app, 'main.ts'), `import { useBuildInfo } from ${JSON.stringify(hook)}\ndocument.title = JSON.stringify(useBuildInfo())\n`)
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    rmSync(app, { recursive: true })
  })

  const warnings: string[] = []
  const settings = (options: MinervaConfigOptions): InlineConfig => {
    warnings.length = 0
    const customLogger = { ...createLogger('silent'), warn: (message: string) => void warnings.push(message) }
    return { ...defineMinervaConfig(options), root: app, configFile: false, customLogger }
  }
  /** Builds the app, runs what a visitor would download, and gives back what it shows. */
  const run = async (options: MinervaConfigOptions): Promise<{ shown: Record<string, unknown>; code: string }> => {
    await build(settings(options))
    const folder = join(app, 'dist/assets')
    const code = readdirSync(folder)
      .filter((name) => name.endsWith('.js'))
      .map((name) => readFileSync(join(folder, name), 'utf8'))
      .join('\n')
    const page = { title: '', createElement: () => ({ relList: { supports: () => true } }) }
    vi.stubGlobal('document', page)
    try {
      // Its own address each time, or the same code would run only once.
      await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(`${code}\n//${app}`)}`)
    } finally {
      vi.unstubAllGlobals()
    }
    return { shown: JSON.parse(page.title), code }
  }

  it('shows the recorded values', async () => {
    const { shown } = await run({ buildInfo: { repository: REPOSITORY } })
    expect(shown).toEqual({
      version: '1.2.3',
      commit: '510f390',
      commitUrl: `${REPOSITORY}/commit/510f390`,
      builtAt: expect.stringMatching(/^\d{4}-\d\d-\d\d \d\d:\d\d UTC$/),
    })
    expect(warnings).toEqual([])
  })

  it('records nothing without the option', async () => {
    const { shown, code } = await run({})
    expect(shown).toEqual({ version: 'unknown', commit: 'unknown', commitUrl: null, builtAt: 'unknown' })
    expect(code).not.toMatch(/510f390|1\.2\.3/)
  })

  it('puts nothing else from the environment or package.json into the bundle', async () => {
    vi.stubEnv('DEPLOY_NOTE', 'only-for-the-build')
    const { code } = await run({ buildInfo: {} })
    expect(code).toContain('1.2.3')
    expect(code).not.toMatch(/only-for-the-build|nobody-else-sees-this/)
    expect(code).not.toContain(SHA)
  })

  it('builds with a bad address, links nowhere, and warns without repeating it', async () => {
    const { shown, code } = await run({ buildInfo: { repository: 'https://hidden-token@github.com/example/app' } })
    expect(shown).toMatchObject({ commit: '510f390', commitUrl: null })
    expect(warnings).toEqual([expect.stringMatching(/buildInfo\.repository.*https:/)])
    expect(code + warnings.join()).not.toContain('hidden-token')
  })

  it('builds without package.json and without git', async () => {
    vi.stubEnv('GITHUB_SHA', undefined)
    rmSync(join(app, 'package.json'))
    const { shown } = await run({ buildInfo: { repository: REPOSITORY } })
    expect(shown).toMatchObject({ version: 'unknown', commit: 'unknown', commitUrl: null })
  })

  it('gives the dev server the same values', async () => {
    const server = await createServer({ ...settings({ buildInfo: { repository: REPOSITORY } }), server: { middlewareMode: true, ws: false } })
    try {
      const defined = Object.values(server.config.define ?? {}).map((value) => JSON.parse(String(value)))
      expect(defined).toEqual([expect.objectContaining({ version: '1.2.3', commit: '510f390' })])
    } finally {
      await server.close()
    }
  })

  it('reads the commit of a checkout, and nothing where there is none', () => {
    expect(readGitCommit(app)).toBeUndefined()
    const repository = join(app, 'checkout')
    mkdirSync(repository)
    const git = (...args: string[]): string => execFileSync('git', args, { cwd: repository, encoding: 'utf8' })
    git('init', '--quiet')
    expect(readGitCommit(repository)).toBeUndefined()
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', 'commit', '--quiet', '--allow-empty', '--message', 'test')
    expect(readGitCommit(repository)?.trim()).toBe(git('rev-parse', 'HEAD').trim())
  })

  it('starts git with fixed words and without a shell', async () => {
    const source = readFileSync(new URL('./build-info.ts', import.meta.url), 'utf8')
    expect(source).toContain("execFileSync('git', ['rev-parse', 'HEAD'],")
    expect(source).not.toMatch(/\bshell\b\s*:|\bexecSync\b|\bspawn/)
  })
})
