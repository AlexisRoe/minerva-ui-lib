import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { diagnose, fitsCaret, weakenedRules } from './doctor.ts'
import { main } from './index.ts'
import { rulesTemplate } from './init.ts'
import { packageManagerOf } from './package-manager.ts'
import { prerequisites } from './prerequisites.ts'

let root: string
let output: string[]

const write = (name: string, data: string): void => {
  mkdirSync(dirname(join(root, name)), { recursive: true })
  writeFileSync(join(root, name), data)
}
const install = (path: string, version: string, extra: object = {}): void => write(`${path}/package.json`, JSON.stringify({ version, ...extra }))
const manifest = (dependencies: Record<string, string>): void => write('package.json', JSON.stringify({ dependencies }))
const DEPENDENCIES = { 'minerva-ui-lib': '1.0.0', react: '19.3.1', i18next: '27.2.15' }
const config = (own: string): string => `export default { plugins: [[{ name: 'minerva:security' }]], server: { host: 'localhost' }, ${own} }`

const problems = async (): Promise<string[]> => (await diagnose(root)).filter(({ level }) => level === 'problem').map(({ message }) => message)
const notes = async (): Promise<string[]> => (await diagnose(root)).filter(({ level }) => level === 'note').map(({ message }) => message)

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'minerva-doctor-'))
  output = []
  for (const method of ['log', 'error'] as const) vi.spyOn(console, method).mockImplementation((text: string) => output.push(text))
  vi.spyOn(prerequisites, 'evaluate').mockReturnValue({ profile: 'app', ready: true, results: [] })
  manifest(DEPENDENCIES)
  write('pnpm-lock.yaml', '')
  write('pnpm-workspace.yaml', rulesTemplate(packageManagerOf(root)))
  install('node_modules/minerva-ui-lib', '1.0.0', {
    peerDependencies: { react: '^19.2.7', i18next: '^27.0.1', sharp: '^0.35.0' },
    peerDependenciesMeta: { sharp: { optional: true } },
  })
  install('node_modules/react', '19.3.1')
  install('node_modules/i18next', '27.2.15')
  write('src/app.css', "@import 'minerva-ui-lib/styles.css';")
  write('vite.config.mjs', config(''))
  write('biome.json', '{ "extends": ["minerva-ui-lib/biome"] }')
  const links = ['icon', 'apple-touch-icon', 'manifest'].map((rel) => `<link rel="${rel}" href="/${rel}.x" />`)
  write('index.html', links.join('\n'))
  for (const rel of ['icon', 'apple-touch-icon', 'manifest']) write(`public/${rel}.x`, '')
  write('AGENTS.md', 'read node_modules/minerva-ui-lib/docs/agents.md')
})
afterEach(() => {
  vi.restoreAllMocks()
  rmSync(root, { recursive: true, force: true })
})

it('finds nothing in a healthy app, changes nothing, and exits with 0', async () => {
  const before = readdirSync(root, { recursive: true })
  expect(await diagnose(root)).toEqual(expect.not.arrayContaining([expect.objectContaining({ level: 'problem' })]))
  expect(await notes()).toEqual([])
  expect(await main(['doctor'], root)).toBe(0)
  expect(output.at(-1)).toContain('No problems found')
  expect(readdirSync(root, { recursive: true })).toEqual(before)
})

it('exits with 1 on a problem, also as JSON, and says how to fix it', async () => {
  rmSync(join(root, 'pnpm-lock.yaml'))
  expect(await main(['doctor'], root)).toBe(1)
  expect(output.join('\n')).toMatch(/PROBLEM {3}pnpm-lock\.yaml is missing[^\n]*\n {10}Fix: pnpm install/)
  expect(await main(['doctor', '--json'], root)).toBe(1)
  expect(JSON.parse(output.at(-1) ?? '')).toMatchObject({ healthy: false })
})

it('includes the prerequisites', async () => {
  vi.spyOn(prerequisites, 'evaluate').mockReturnValue({
    profile: 'app',
    ready: false,
    results: [{ name: 'node', status: 'outdated', found: '24.0.0', wanted: '>= 26.0.0', message: '', fix: 'nvm install 26' }],
  })
  expect(await problems()).toEqual(['node is 24.0.0, needed is >= 26.0.0.'])
})

describe('packages', () => {
  it.each([
    ['a range', { react: '^19.3.1' }, 'react is "^19.3.1"'],
    ['a tag', { react: 'latest' }, 'react is "latest"'],
    ["somebody else's minerva-ui", { 'minerva-ui': '1.0.0' }, 'a package of somebody else'],
  ])('reports %s', async (_name, dependencies, message) => {
    manifest({ ...DEPENDENCIES, ...dependencies })
    expect(await problems()).toEqual([expect.stringContaining(message)])
  })

  it('reports a missing peer, but not an optional one', async () => {
    manifest({ 'minerva-ui-lib': '1.0.0', react: '19.3.1' })
    expect(await problems()).toEqual([expect.stringContaining('i18next is not in package.json')])
  })

  it('reports a version outside the range', async () => {
    install('node_modules/react', '18.3.0')
    expect(await problems()).toEqual([expect.stringContaining('react 18.3.0 is outside ^19.2.7')])
  })

  it('reports a second copy of React, which another package brought along', async () => {
    install('node_modules/react-dom', '19.3.1')
    install('node_modules/react-dom/node_modules/react', '19.2.9')
    expect(await problems()).toEqual([expect.stringContaining('react is installed 2 times (19.3.1 and 19.2.9)')])
  })
})

describe('protections', () => {
  it.each([
    ['a weakened header', config("preview: { headers: { 'x-frame-options': 'ALLOWALL' } }"), "preview.headers['x-frame-options']"],
    ['inlined assets', config('build: { assetsInlineLimit: 4096 }'), 'build.assetsInlineLimit'],
    ['a configuration without the library', 'export default {}', 'does not set the security headers'],
    ['a configuration that does not load', 'throw new Error("no such file")', 'does not load: no such file'],
  ])('reports %s', async (_name, text, message) => {
    write('vite.config.mjs', text)
    expect(await problems()).toEqual([expect.stringContaining(message)])
  })

  it.each([
    ['self-contained', ["server.headers['origin-agent-cluster']", "server.headers['x-permitted-cross-domain-policies']"]],
    ['app', []],
    ['outlook-addin', []],
  ])('knows the headers of the profile %s, from the real configuration', async (profile, expected) => {
    // The library itself writes the mark that doctor reads, so both are tested together.
    const { defineMinervaConfig } = await import('../vite/index.ts')
    const headers = { 'origin-agent-cluster': '?0', 'x-permitted-cross-domain-policies': 'all' }
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    vi.stubGlobal('realConfig', defineMinervaConfig({ profile: profile as 'app', overrides: { server: { headers } } }))
    write('vite.config.mjs', 'export default globalThis.realConfig')
    const found = await problems()
    vi.unstubAllGlobals()
    expect(found).toEqual(expected.map((name) => expect.stringContaining(name)))
  })

  it("reports pnpm's safety rules when they are missing or weaker", async () => {
    write('pnpm-workspace.yaml', rulesTemplate(packageManagerOf(root)).replace('4320', '60'))
    expect(await problems()).toEqual([expect.stringMatching(/pnpm-workspace\.yaml lacks or weakens minimumReleaseAge\. /)])
    rmSync(join(root, 'pnpm-workspace.yaml'))
    expect(await problems()).toEqual([
      expect.stringContaining('pnpm-workspace.yaml lacks or weakens minimumReleaseAge, blockExoticSubdeps, strictDepBuilds, trustPolicy'),
    ])
  })

  it("accepts pnpm's safety rules from the workspace the app is in", async () => {
    write('apps/web/package.json', '{}')
    const found = await diagnose(join(root, 'apps/web'))
    expect(found).toContainEqual({ level: 'ok', message: "pnpm's safety rules are on" })
  })

  it('reports a missing configuration', async () => {
    rmSync(join(root, 'vite.config.mjs'))
    rmSync(join(root, 'biome.json'))
    expect(await problems()).toEqual([expect.stringContaining('no vite.config.ts'), expect.stringContaining('no biome.json')])
  })

  it('reads a configuration with comments, and reports a rule that is off', async () => {
    rmSync(join(root, 'biome.json'))
    write(
      'biome.jsonc',
      '{ // ours: "https://example.com"\n "extends": ["minerva-ui-lib/biome"], "linter": { "rules": { "security": { "noGlobalEval": "off", }, } } }',
    )
    expect(await problems()).toEqual([expect.stringContaining('biome.jsonc weakens security/noGlobalEval')])
  })

  it('reports comments that switch off a security rule, and leaves the others alone', async () => {
    // Put together here, so that Biome does not take them for real ones.
    const ignore = (rule: string): string => `// biome-${'ignore'} ${rule}: a reason\n`
    write('src/a.tsx', ignore('lint/security/noDangerouslySetInnerHtml'))
    write('src/b.ts', ignore('lint/security/noSecrets') + ignore('lint/style/useTemplate'))
    write('src/c.ts', ignore('lint'))
    write('src/d.ts', ignore('lint/plugin'))
    write('src/e.ts', ignore('lint/plugin/known-secrets'))
    expect(await problems()).toEqual([
      expect.stringContaining('src/a.tsx ignores security/noDangerouslySetInnerHtml'),
      expect.stringContaining('src/b.ts ignores security/noSecrets'),
      expect.stringContaining('src/c.ts ignores every lint rule'),
      expect.stringContaining('src/d.ts ignores plugin'),
      expect.stringContaining('src/e.ts ignores plugin/known-secrets'),
    ])
  })
})

describe('an app that uses npm', () => {
  beforeEach(() => {
    rmSync(join(root, 'pnpm-lock.yaml'))
    rmSync(join(root, 'pnpm-workspace.yaml'))
    write('package-lock.json', '{}')
    write('.npmrc', rulesTemplate(packageManagerOf(root)))
  })

  it('is healthy with its own lockfile and rules', async () => {
    expect(await problems()).toEqual([])
    expect(prerequisites.evaluate).toHaveBeenCalledWith('app-npm')
    expect(await diagnose(root)).toContainEqual({ level: 'ok', message: "npm's safety rules are on" })
  })

  it("reports npm's safety rules when they are missing or weaker, with npm's commands and without its token", async () => {
    write('.npmrc', '//registry.example.com/:_authToken=secret-value\nmin-release-age=1\nallow-git=root\nstrict-allow-scripts=true\n')
    manifest({ ...DEPENDENCIES, react: '^19.3.1' })
    expect(await main(['doctor'], root)).toBe(1)
    const text = output.join('\n')
    expect(text).toMatch(
      /\.npmrc lacks or weakens min-release-age, allow-remote\. [^\n]*\n {10}Fix: Write each on a line of its own: min-release-age=3; allow-remote=root/,
    )
    expect(text).toContain('npm install --save-exact react')
    expect(text).not.toContain('secret-value')
    expect(text).not.toContain('pnpm')
  })

  it('needs its lockfile', async () => {
    write('package.json', JSON.stringify({ packageManager: 'npm@11.21.3', dependencies: DEPENDENCIES }))
    rmSync(join(root, 'package-lock.json'))
    expect(await problems()).toEqual([expect.stringContaining('package-lock.json is missing')])
  })

  it('is told how to get rid of "packageManager", which an earlier init wrote', async () => {
    write('package.json', JSON.stringify({ packageManager: 'pnpm@12.30.1', dependencies: DEPENDENCIES }))
    await main(['doctor'], root)
    expect(output.join('\n')).toContain('If this app uses npm: remove "packageManager" from package.json, and run init again')
  })

  it('takes lockfile and rules from its workspace, and not from any folder above', async () => {
    vi.stubEnv('npm_config_user_agent', 'npm/11.21.3')
    write('apps/web/package.json', '{}')
    const missing = async (): Promise<string[]> =>
      (await diagnose(join(root, 'apps/web'))).filter(({ level }) => level === 'problem').map(({ message }) => message)
    expect(await missing()).toEqual(expect.arrayContaining([expect.stringContaining('package-lock.json is missing'), expect.stringContaining('.npmrc lacks')]))
    write('package.json', '{ "workspaces": ["apps/*"] }')
    expect(await missing()).not.toEqual(expect.arrayContaining([expect.stringMatching(/package-lock|npmrc/)]))
    vi.unstubAllEnvs()
  })
})

it('says what to write when the project is not an ES module', async () => {
  // The words of Node.js. Vitest loads the file in its own way, and would not say them.
  write('vite.config.mjs', 'throw new Error("Cannot use import statement outside a module")')
  write('package.json', JSON.stringify({ type: 'commonjs', dependencies: DEPENDENCIES }))
  await main(['doctor'], root)
  expect(output.join('\n')).toContain('Fix: Write "type": "module" into package.json')
})

describe('the page', () => {
  it('reports styles that are missing or commented out', async () => {
    write('src/app.css', "/* @import 'minerva-ui-lib/styles.css'; */")
    expect(await problems()).toEqual([expect.stringContaining('No file in src/ imports the styles')])
  })

  it('reports a missing icon file, and a missing tag', async () => {
    rmSync(join(root, 'public/icon.x'))
    write('index.html', '<link rel="icon" href="/icon.x"><link rel="manifest" href="/manifest.x">')
    expect(await problems()).toEqual([expect.stringContaining('public/icon.x is missing'), expect.stringContaining('rel="apple-touch-icon"')])
  })

  it.each(['-->', ''])('does not count a tag inside a comment that ends with "%s"', async (end) => {
    write('index.html', `<link rel="icon" href="/icon.x"><link rel="manifest" href="/manifest.x"><!-- <link rel="apple-touch-icon" href="/x"> ${end}`)
    expect(await problems()).toEqual([expect.stringContaining('rel="apple-touch-icon"')])
  })

  it('only notes that agents are not pointed to the documentation', async () => {
    rmSync(join(root, 'AGENTS.md'))
    expect(await problems()).toEqual([])
    expect(await notes()).toHaveLength(1)
  })
})

it('knows which versions a caret range takes', () => {
  for (const version of ['19.2.7', '19.2.8', '19.3.0']) expect(fitsCaret(version, '^19.2.7'), version).toBe(true)
  for (const version of ['19.2.6', '18.9.9', '20.0.0', '19.3.0-rc.1']) expect(fitsCaret(version, '^19.2.7'), version).toBe(false)
  expect([fitsCaret('0.35.6', '^0.35.0'), fitsCaret('0.36.0', '^0.35.0'), fitsCaret('0.0.4', '^0.0.3')]).toEqual([true, false, false])
})

it('every peer range of this library is one doctor can judge', () => {
  const { peerDependencies } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { peerDependencies: Record<string, string> }
  for (const [name, range] of Object.entries(peerDependencies)) expect(fitsCaret(range.slice(1), range), name).toBe(true)
})

it('finds weakened rules in groups, options and overrides', () => {
  const rules = (part: object): object => ({ linter: { rules: part } })
  expect(weakenedRules(rules({ security: 'off' }))).toEqual(['security'])
  expect(weakenedRules(rules({ style: { noRestrictedImports: { level: 'warn' }, useTemplate: 'off' } }))).toEqual(['style/noRestrictedImports'])
  expect(weakenedRules({ linter: { enabled: false }, overrides: [rules({ security: { noBlankTarget: 'info' } })] })).toEqual([
    'linter.enabled',
    'overrides[0] security/noBlankTarget',
  ])
  expect(weakenedRules(rules({ security: { noBlankTarget: 'error' } }))).toEqual([])
})

describe('names from before 1.0.0', () => {
  it('reports each place with its line and what to write, also as JSON', async () => {
    write('index.html', `<html data-ground="paper">\n${readFileSync(join(root, 'index.html'), 'utf8')}`)
    const code = ["import { useGround } from 'minerva-ui-lib/app'", "useGround(dark ? 'night' : 'light')", 'export const a = <b className="font-medium" />']
    write('src/App.tsx', code.join('\n'))
    expect(await problems()).toEqual([
      expect.stringMatching(/^index\.html:1 uses data-ground="paper"\. /),
      expect.stringMatching(/^src\/App\.tsx:2 uses useGround\('night'\)\. /),
      expect.stringMatching(/^src\/App\.tsx:3 uses font-medium\. /),
    ])
    expect(await main(['doctor', '--json'], root)).toBe(1)
    const { healthy, findings } = JSON.parse(output.at(-1) ?? '') as { healthy: boolean; findings: object[] }
    expect(healthy).toBe(false)
    expect(findings).toContainEqual({ level: 'problem', message: expect.stringContaining('index.html:1'), fix: 'Write "light"' })
  })

  it('stays quiet about the files that init writes', async () => {
    const templates = new URL('../../templates/app/', import.meta.url)
    for (const file of ['index.html', 'src/app.css', 'src/main.tsx', 'src/routes.tsx', 'src/start.tsx', 'src/start.test.tsx', 'src/state.ts']) {
      write(file, readFileSync(new URL(file, templates), 'utf8'))
    }
    expect(await diagnose(root)).toContainEqual({ level: 'ok', message: 'No names from before 1.0.0' })
  })

  it('only notes a file it cannot read', async () => {
    write('src/broken.ts', 'const <')
    expect(await problems()).toEqual([])
    expect(await notes()).toEqual([expect.stringContaining('src/broken.ts cannot be read')])
  })
})
