import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { element, hostileSvgs, pathWith, svg } from '../../tests/fixtures/svg.ts'
import { withDarkMode } from './icons.ts'
import { main } from './index.ts'

const MARK = svg(pathWith({ fill: '#242424', d: 'M1 1H19V9H1Z' }), { viewBox: '0 0 20 10' })
const SMALL = svg(pathWith({ fill: '#242424', d: 'M5 0L10 10H0Z' }), { viewBox: '0 0 10 10' })

// Each test draws up to 16 icons. Beside the browser tests on GitHub that took longer than the usual 5 seconds.
vi.setConfig({ testTimeout: 30_000 })

let root: string
let errors: string[]

const icons = (...args: string[]): Promise<number> => main(['icons', ...args], root)
const file = (name: string): Buffer => readFileSync(join(root, name))
const write = (name: string, data: string | Buffer): void => {
  mkdirSync(dirname(join(root, name)), { recursive: true })
  writeFileSync(join(root, name), data)
}
/** The colour and opacity of one pixel. */
async function pixel(name: string, x: number, y: number): Promise<number[]> {
  const { data, info } = await sharp(file(name)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return [...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4)]
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'minerva-icons-'))
  errors = []
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation((text: string) => errors.push(text))
  write('mark.svg', MARK)
  write('small.svg', SMALL)
})
afterEach(() => {
  vi.restoreAllMocks()
  rmSync(root, { recursive: true, force: true })
})

describe('drawing', () => {
  it('writes every icon in its exact size, transparent or opaque as each one needs', async () => {
    expect(await icons('--master', 'mark.svg', '--small', 'small.svg', '--profile', 'outlook-addin', '--name', 'Inspect')).toBe(0)
    const sizes = { 'apple-touch-icon': 180, 'icons/icon-192': 192, 'icons/icon-512': 512, 'icons/maskable-512': 512 }
    const outlook = Object.fromEntries([16, 20, 24, 32, 40, 48, 64, 80, 128].map((size) => [`icons/outlook-${size}`, size]))
    for (const [name, size] of Object.entries({ ...sizes, ...outlook })) {
      expect(await sharp(file(`public/${name}.png`)).metadata(), name).toMatchObject({ width: size, height: size })
    }
    for (const name of ['apple-touch-icon', 'icons/maskable-512']) expect(await pixel(`public/${name}.png`, 0, 0)).toEqual([0xff, 0xff, 0xff, 255])
    expect((await pixel('public/icons/icon-512.png', 0, 0))[3]).toBe(0)
    expect(JSON.parse(file('public/site.webmanifest').toString())).toMatchObject({ name: 'Inspect', display: 'browser' })
  })

  it('keeps maskable artwork inside the circle every launcher shows', async () => {
    await icons('--master', 'mark.svg')
    const { data, info } = await sharp(file('public/icons/maskable-512.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    let farthest = 0
    for (let i = 0; i < data.length; i += 4) {
      if ((data[i] ?? 255) > 0x80) continue
      farthest = Math.max(farthest, Math.hypot(((i / 4) % info.width) - 255.5, Math.floor(i / 4 / info.width) - 255.5))
    }
    expect(farthest).toBeGreaterThan(195)
    expect(farthest).toBeLessThanOrEqual(0.4 * 512 + 1)
  })

  it('packs 16, 32 and 48px into favicon.ico', async () => {
    await icons('--master', 'mark.svg')
    const ico = file('public/favicon.ico')
    expect(ico.readUInt16LE(4)).toBe(3)
    for (const [index, size] of [16, 32, 48].entries()) {
      const entry = 6 + 16 * index
      const [length, offset] = [ico.readUInt32LE(entry + 8), ico.readUInt32LE(entry + 12)]
      expect(ico.readUInt8(entry)).toBe(size)
      expect(await sharp(ico.subarray(offset, offset + length)).metadata()).toMatchObject({ format: 'png', width: size, height: size })
    }
  })

  it('accepts a large PNG, without a favicon.svg, and refuses a small one', async () => {
    const png = (size: number): Promise<Buffer> =>
      sharp({ create: { width: size, height: size, channels: 4, background: '#242424' } })
        .png()
        .toBuffer()
    write('large.png', await png(1024))
    write('tiny.png', await png(1023))
    expect(await icons('--master', 'large.png')).toBe(0)
    expect(existsSync(join(root, 'public/favicon.svg'))).toBe(false)
    expect(await icons('--master', 'tiny.png')).toBe(1)
    expect(errors.at(-1)).toContain('Use at least 1024px')
  })
})

describe('the favicon on dark browser tabs', () => {
  it('adds one rule to artwork in one colour', async () => {
    await icons('--master', 'mark.svg')
    const favicon = file('public/favicon.svg').toString()
    expect(favicon.match(/<style>/g)).toHaveLength(1)
    expect(favicon).toContain('@media(prefers-color-scheme:dark)')
    expect(favicon.replace(/<style>.*<\/style>/, '')).toBe(MARK)
  })

  it('leaves artwork alone that would become a white blot', () => {
    const colours = svg(pathWith({ fill: '#242424', stroke: '#fff' }))
    const styled = svg(pathWith({ style: 'opacity:1' }))
    for (const source of [colours, styled]) expect(withDarkMode(source)).toBe(source)
    expect(withDarkMode(MARK, true)).toBe(MARK)
  })
})

describe('--tile', () => {
  const INK = [0x24, 0x24, 0x24, 255]
  const WHITE = [255, 255, 255, 255]

  it('paints the artwork white on the colour, for phones and installed apps', async () => {
    expect(await icons('--master', 'mark.svg', '--tile', '#242424')).toBe(0)
    for (const [name, size] of Object.entries({ 'apple-touch-icon': 180, 'icons/icon-192': 192, 'icons/icon-512': 512, 'icons/maskable-512': 512 })) {
      expect(await pixel(`public/${name}.png`, size / 2, size / 2), name).toEqual(WHITE)
      expect(await pixel(`public/${name}.png`, size / 2, 8), name).toEqual(INK)
    }
  })

  it('rounds the corners only where the system does not cut the icon itself', async () => {
    await icons('--master', 'mark.svg', '--tile', '#242424')
    for (const name of ['icons/icon-192', 'icons/icon-512']) expect((await pixel(`public/${name}.png`, 0, 0))[3], name).toBe(0)
    for (const name of ['apple-touch-icon', 'icons/maskable-512']) expect(await pixel(`public/${name}.png`, 0, 0), name).toEqual(INK)
  })

  it('leaves the favicon and the Outlook icons as they are', async () => {
    const names = ['favicon.svg', 'favicon.ico', 'icons/outlook-80.png']
    await icons('--master', 'mark.svg', '--profile', 'outlook-addin')
    const before = names.map((name) => file(`public/${name}`))
    expect(await icons('--master', 'mark.svg', '--profile', 'outlook-addin', '--tile', '#242424')).toBe(0)
    expect(names.map((name) => file(`public/${name}`))).toEqual(before)
  })

  it('refuses artwork in several colours, which would become a white blot', async () => {
    write('mark.svg', svg(pathWith({ fill: '#242424', d: 'M1 1H19V9H1Z' }) + pathWith({ fill: '#ff0000', d: 'M2 2H9V8H2Z' }), { viewBox: '0 0 20 10' }))
    expect(await icons('--master', 'mark.svg', '--tile', '#242424')).toBe(1)
    expect(errors.at(-1)).toContain('--tile needs an SVG in one colour')
    expect(existsSync(join(root, 'public'))).toBe(false)
  })

  it('belongs to what --check compares', async () => {
    await icons('--master', 'mark.svg', '--tile', '#242424')
    expect(await icons('--master', 'mark.svg', '--tile', '#242424', '--check')).toBe(0)
    expect(await icons('--master', 'mark.svg', '--check')).toBe(1)
  })
})

describe('refusing', () => {
  it.each([...hostileSvgs, ['text', svg(element('text', {}, 'M'))]])('a master with %s, before anything is written', async (_name, source) => {
    write('mark.svg', source)
    expect(await icons('--master', 'mark.svg')).toBe(1)
    expect(errors.at(-1)).toContain('The SVG contains')
    expect(readdirSync(root).sort()).toEqual(['mark.svg', 'small.svg'])
  })

  it('to replace files it did not create, unless forced', async () => {
    write('public/favicon.ico', 'mine')
    expect(await icons('--master', 'mark.svg')).toBe(1)
    expect(errors.at(-1)).toContain('favicon.ico')
    expect(file('public/favicon.ico').toString()).toBe('mine')
    expect(await icons('--master', 'mark.svg', '--force')).toBe(0)
    expect(await icons('--master', 'mark.svg')).toBe(0)
  })

  it('to write outside the project, also through a link', async () => {
    const outside = mkdtempSync(join(tmpdir(), 'minerva-outside-'))
    try {
      expect(await icons('--master', 'mark.svg', '--out', '../elsewhere')).toBe(1)
      symlinkSync(outside, join(root, 'public'), 'junction')
      expect(await icons('--master', 'mark.svg')).toBe(1)
      expect(errors.at(-1)).toContain('outside the project')
      expect(readdirSync(outside)).toEqual([])
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })

  it.each([
    ['no master', []],
    ['a bad colour', ['--master', 'mark.svg', '--background', 'red']],
    ['a bad tile', ['--master', 'mark.svg', '--tile', 'ink']],
    ['a bad profile', ['--master', 'mark.svg', '--profile', 'web']],
    ['an unknown option', ['--master', 'mark.svg', '--colour']],
  ])('%s, and shows how to call it', async (_name, args) => {
    expect(await icons(...args)).toBe(2)
    expect(errors.at(-1)).toContain('Usage:')
  })
})

describe('--check', () => {
  it('passes after a run, also after a second one', async () => {
    for (let i = 0; i < 2; i++) {
      expect(await icons('--master', 'mark.svg')).toBe(0)
      expect(await icons('--master', 'mark.svg', '--check')).toBe(0)
    }
  })

  it.each([
    ['a changed file', () => write('public/favicon.ico', 'x'), 'favicon.ico was changed by hand'],
    ['a deleted file', () => rmSync(join(root, 'public/apple-touch-icon.png')), 'apple-touch-icon.png is missing'],
    ['a changed master', () => write('mark.svg', SMALL), 'The master or the options changed'],
    ['a missing lock file', () => rmSync(join(root, 'icons.lock.json')), 'icons.lock.json is missing'],
  ])('fails after %s', async (_name, change, message) => {
    await icons('--master', 'mark.svg')
    change()
    expect(await icons('--master', 'mark.svg', '--check')).toBe(1)
    expect(errors.at(-1)).toContain(message)
  })
})
