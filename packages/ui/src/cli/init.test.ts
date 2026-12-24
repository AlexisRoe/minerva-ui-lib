import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { main } from './index.ts'
import { AGENT_POINTER, completeManifest, testedVersions } from './init.ts'
import { prerequisites } from './prerequisites.ts'

let folder: string
let root: string
let output: string[]

const init = (...args: string[]): Promise<number> => main(['init', ...args], root)
const read = (name: string): string => readFileSync(join(root, name), 'utf8')
const write = (name: string, data: string): void => {
  mkdirSync(dirname(join(root, name)), { recursive: true })
  writeFileSync(join(root, name), data)
}
const everything = (): string[] => (readdirSync(root, { recursive: true }) as string[]).sort()

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'minerva-init-test-'))
  root = join(folder, 'app')
  mkdirSync(root)
  output = []
  for (const method of ['log', 'error'] as const) vi.spyOn(console, method).mockImplementation((text: string) => output.push(text))
  // What this computer has installed is not what these tests are about.
  vi.spyOn(prerequisites, 'evaluate').mockReturnValue({ profile: 'app', ready: true, results: [] })
  // Nor what started the tests: without files that say so, it decides between pnpm and npm.
  vi.stubEnv('npm_config_user_agent', 'pnpm/12.30.1')
  write('package.json', '{\n  "name": "app"\n}\n')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  rmSync(folder, { recursive: true, force: true })
})

describe('a new app', () => {
  it('gets the files, the exact versions and the scripts', async () => {
    expect(await init()).toBe(0)
    for (const name of [
      '.gitignore',
      '.node-version',
      'AGENTS.md',
      'biome.json',
      'index.html',
      'pnpm-workspace.yaml',
      'public/favicon.svg',
      'scripts/check-pinned.mjs',
      'src/main.tsx',
      'tsconfig.json',
      'vite.config.ts',
    ]) {
      expect(existsSync(join(root, name)), name).toBe(true)
    }
    expect(everything().filter((name) => /outlook|_/.test(name))).toEqual([])
    const manifest = JSON.parse(read('package.json')) as Record<string, unknown>
    expect(manifest).toMatchObject({
      name: 'app',
      type: 'module',
      packageManager: testedVersions().packageManager,
      dependencies: testedVersions().dependencies,
    })
    expect(output.join('\n')).not.toContain('pnpm clean')
  })

  it('for Outlook gets its profile and its icons', async () => {
    expect(await init('--profile', 'outlook-addin')).toBe(0)
    expect(read('vite.config.ts')).toContain("profile: 'outlook-addin'")
    expect(existsSync(join(root, 'public/icons/outlook-80.png'))).toBe(true)
    expect(output.join('\n')).toContain('not tested inside Outlook')
  })

  it('is told to renew a lockfile from before the safety settings', async () => {
    write('pnpm-lock.yaml', '')
    await init()
    expect(output.join('\n')).toContain('pnpm clean --lockfile')
  })

  it('writes nothing in a dry run, and says what it would do', async () => {
    const before = everything()
    expect(await init('--dry-run')).toBe(0)
    expect(everything()).toEqual(before)
    expect(read('package.json')).toBe('{\n  "name": "app"\n}\n')
    expect(output.join('\n')).toContain('src/main.tsx')
  })
})

describe('an existing project', () => {
  it('keeps its files, and gives them up only with --force', async () => {
    write('src/main.tsx', 'mine')
    await init()
    expect(read('src/main.tsx')).toBe('mine')
    expect(output.join('\n')).toMatch(/Kept[^\n]*\n {2}src\/main\.tsx/)
    await init('--force')
    expect(read('src/main.tsx')).toContain('MinervaProviders')
  })

  it('changes nothing on a second run', async () => {
    await init()
    const before = everything()
      .filter((name) => name.includes('.'))
      .map((name) => [name, existsSync(join(root, name)) && !name.endsWith('.png') ? read(name) : ''])
    await init()
    expect(
      everything()
        .filter((name) => name.includes('.'))
        .map((name) => [name, !name.endsWith('.png') ? read(name) : '']),
    ).toEqual(before)
  })

  it('gets the safety rules that its pnpm settings lack, and is told so', async () => {
    write('pnpm-workspace.yaml', 'minimumReleaseAgeExclude:\n  - minerva-ui-lib@0.1.0\n')
    write('pnpm-lock.yaml', '')
    await init('--dry-run')
    expect(read('pnpm-workspace.yaml')).not.toContain('trustPolicy')
    await init()
    expect(read('pnpm-workspace.yaml')).toMatch(/- minerva-ui-lib\n[\s\S]*\ntrustPolicy: no-downgrade\n/)
    expect(output.join('\n')).toMatch(/extend {4}pnpm-workspace\.yaml: saveExact, minimumReleaseAge,/)
    expect(output.join('\n')).toContain('pnpm clean --lockfile')
  })

  it('is told what to add to pnpm settings that cannot be extended', async () => {
    write('pnpm-workspace.yaml', '{ saveExact: true }\n')
    await init()
    expect(read('pnpm-workspace.yaml')).toBe('{ saveExact: true }\n')
    expect(output.join('\n')).toMatch(/by hand\n[\s\S]*trustPolicy: no-downgrade/)
  })

  it('gets no pnpm settings of its own inside a workspace', async () => {
    writeFileSync(join(folder, 'pnpm-workspace.yaml'), 'packages: [app]\n')
    await init()
    expect(existsSync(join(root, 'pnpm-workspace.yaml'))).toBe(false)
    expect(JSON.parse(read('package.json'))).not.toHaveProperty('packageManager')
  })
})

describe('an app that uses npm', () => {
  /** What `npm init -y` and `npm install` leave behind. */
  const fromNpm = (extra: object = {}): void => {
    write('package.json', JSON.stringify({ name: 'app', type: 'commonjs', scripts: { test: 'echo "Error: no test specified" && exit 1' }, ...extra }))
    write('package-lock.json', '{}')
  }
  const manifest = (): Record<string, unknown> => JSON.parse(read('package.json')) as Record<string, unknown>

  it("gets npm's safety rules, and nothing of pnpm", async () => {
    fromNpm()
    expect(await init()).toBe(0)
    expect(prerequisites.evaluate).toHaveBeenCalledWith('app-npm')
    expect(read('.npmrc')).toContain('\nstrict-allow-scripts=true\n')
    expect(existsSync(join(root, 'pnpm-workspace.yaml'))).toBe(false)
    expect(manifest()).toMatchObject({ type: 'module', allowScripts: { fsevents: false } })
    expect(manifest()).not.toHaveProperty('packageManager')
    const next = output.join('\n').split('Next\n')[1]
    expect(next).toContain('Delete node_modules and package-lock.json')
    expect(next).toContain('npx playwright install chromium   (for npm run test)')
    expect(next).not.toContain('pnpm')
  })

  it('is recognised by what started the command, if no file says it', async () => {
    vi.stubEnv('npm_config_user_agent', 'npm/11.21.3 node/v26.15.1')
    await init()
    expect(existsSync(join(root, '.npmrc'))).toBe(true)
  })

  it('keeps its own choices, and prints no token', async () => {
    fromNpm({ type: 'commonjs', scripts: { test: 'jest' }, allowScripts: { fsevents: true, other: true } })
    write('.npmrc', '//registry.example.com/:_authToken=secret-value\nmin-release-age=7\n')
    await init()
    expect(read('.npmrc')).toMatch(/^\/\/registry\.example\.com\/:_authToken=secret-value\nmin-release-age=7\n\n# Added/)
    expect(read('.npmrc').match(/min-release-age=/g)).toHaveLength(1)
    expect(manifest()).toMatchObject({ type: 'commonjs', allowScripts: { fsevents: true, other: true } })
    expect(output.join('\n')).not.toContain('secret-value')
  })

  it('gets no rules of its own inside a workspace, where npm would ignore them', async () => {
    writeFileSync(join(folder, 'package.json'), '{ "workspaces": ["app"] }')
    vi.stubEnv('npm_config_user_agent', '')
    await init()
    expect(existsSync(join(root, '.npmrc'))).toBe(false)
    expect(manifest()).not.toHaveProperty('allowScripts')
    expect(output.join('\n')).toContain('.npmrc: this app belongs to the workspace')
  })
})

describe('package.json', () => {
  const tested = { node: '26.0.0', packageManager: 'pnpm@12.0.0', dependencies: { react: '19.3.1' }, devDependencies: { vite: '8.4.4' } }

  it('keeps every choice of the app, and gives advice about ranges', () => {
    const app = { type: 'commonjs', scripts: { test: 'jest' }, dependencies: { vite: '8.4.0', react: '^19.0.0' } }
    const { manifest, advice } = completeManifest(app, tested)
    expect(manifest).toMatchObject(app)
    expect(manifest.devDependencies).toBeUndefined()
    expect(advice).toEqual([expect.stringContaining('react is "^19.0.0"')])
    expect(advice[0]).toContain('19.3.1')
  })

  it('replaces only the test script that pnpm init leaves behind', () => {
    expect(completeManifest({ scripts: { test: 'echo "Error: no test specified" && exit 1' } }, tested).manifest.scripts?.test).toBe('vitest run')
  })
})

describe('instructions for agents', () => {
  const NAMES = [
    'AGENTS.md',
    'AGENT.md',
    'CLAUDE.md',
    'GEMINI.md',
    '.github/copilot-instructions.md',
    'agents.md',
    'Claude.MD',
    '.github/Copilot-Instructions.md',
  ]

  it.each(
    NAMES.flatMap(
      (name) =>
        [
          [name, []],
          [name, ['--force']],
        ] as [string, string[]][],
    ),
  )('in %s are never changed (%j)', async (name, args) => {
    const text = '# Ours\r\n\tkeep  \n\n'
    write(name, text)
    expect(await init(...args)).toBe(0)
    expect(readFileSync(join(root, name)).equals(Buffer.from(text))).toBe(true)
    if (name.toLowerCase() !== 'agents.md') expect(existsSync(join(root, 'AGENTS.md'))).toBe(false)
    expect(output.join('\n')).toContain(AGENT_POINTER)
  })

  // Windows lets only administrators create links to files.
  it.skipIf(process.platform === 'win32').each([
    ['to a file', true],
    ['to nothing', false],
  ])('count when they are a link %s', async (_name, target) => {
    if (target) writeFileSync(join(folder, 'shared.md'), 'shared')
    symlinkSync(join(folder, 'shared.md'), join(root, 'CLAUDE.md'))
    expect(await init('--force')).toBe(0)
    expect(existsSync(join(root, 'AGENTS.md'))).toBe(false)
    expect(existsSync(join(folder, 'shared.md'))).toBe(target)
  })
})

describe('stopping before anything is written', () => {
  it('at a link that leads outside the project', async () => {
    mkdirSync(join(folder, 'outside'))
    symlinkSync(join(folder, 'outside'), join(root, 'src'), 'junction')
    expect(await init('--force')).toBe(1)
    expect(output.join('\n')).toContain('outside')
    expect(readdirSync(join(folder, 'outside'))).toEqual([])
    expect(everything()).toEqual(['package.json', 'src'])
  })

  it.skipIf(process.platform === 'win32')('at a link to a file that does not exist yet', async () => {
    symlinkSync(join(folder, 'planted'), join(root, 'biome.json'))
    expect(await init()).toBe(1)
    expect(existsSync(join(folder, 'planted'))).toBe(false)
  })

  it('without a package.json, or with a broken one', async () => {
    write('package.json', '{')
    expect(await init()).toBe(1)
    rmSync(join(root, 'package.json'))
    expect(await init()).toBe(1)
    expect(output.at(-1)).toContain('pnpm init')
    expect(everything()).toEqual([])
  })

  it('when the computer lacks something', async () => {
    vi.spyOn(prerequisites, 'evaluate').mockReturnValue({
      profile: 'app',
      ready: false,
      results: [{ name: 'git', status: 'missing', found: null, wanted: '>= 2.30.0', message: '', fix: 'install git' }],
    })
    expect(await init()).toBe(1)
    expect(everything()).toEqual(['package.json'])
  })
})

describe('calling it', () => {
  it.each([[['init', '--profile', 'web']], [['init', '--what']], [['unknown']], [['--what']]])('%j is wrong, and shows how', async (args) => {
    expect(await main(args, root)).toBe(2)
    expect(output.join('\n')).toContain('Usage:')
  })
  it.each([[[]], [['--help']], [['init', '--help']]])('%j helps, and writes nothing', async (args) => {
    expect(await main(args, root)).toBe(0)
    expect(everything()).toEqual(['package.json'])
  })
})
