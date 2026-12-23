#!/usr/bin/env node
/**
 * Generates every app icon from one master file.
 *
 *   node generate-icons.ts --master logo.svg
 *   node generate-icons.ts --master logo.svg --small logo-small.svg --profile outlook-addin
 *   node generate-icons.ts --master logo.png --check
 *
 * Needs Node.js 26 and `sharp`. Makes no network request.
 */
import { createHash } from 'node:crypto'
import { existsSync, realpathSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import sharp, { type Sharp } from 'sharp'

/** Lives in the project root, not in the public folder. Commit it. */
const LOCK_FILE = 'icons.lock.json'
const RENDER_SIZE = 2048
const MIN_PNG_SIZE = 1024
const MAX_FILE_BYTES = 5 * 1024 * 1024
/** Generator version. Raise it when the output changes for the same input. */
const GENERATOR = 1

type Profile = 'app' | 'outlook-addin'

export interface IconOptions {
  master: string
  /** Simplified drawing for 32px and below. Defaults to the master. */
  small?: string | undefined
  out: string
  background: string
  name: string
  profile: Profile
  force: boolean
}

interface Lock {
  generator: number
  out: string
  input: string
  files: Record<string, string>
}

interface Source {
  bytes: Buffer
  isSvg: boolean
  /** High-resolution PNG, with transparent edges removed. */
  image: Buffer
  width: number
  height: number
}

const sha256 = (data: Buffer | string): string => createHash('sha256').update(data).digest('hex')

/** Rejects anything in an SVG that could run code, load a file, or render differently elsewhere. */
export function assertSafeSvg(svg: string): void {
  const problems: string[] = []
  const tag = (name: string): RegExp => new RegExp(`<\\s*(?:[\\w.-]+:)?${name}\\b`, 'i')

  if (/<!(?:DOCTYPE|ENTITY)/i.test(svg)) problems.push('DOCTYPE or ENTITY')
  if (/<\?(?!xml\s)/i.test(svg)) problems.push('processing instruction')
  for (const name of ['script', 'foreignObject', 'image', 'iframe', 'animate', 'set', 'handler']) {
    if (tag(name).test(svg)) problems.push(`<${name}>`)
  }
  if (tag('text').test(svg)) problems.push('<text>, convert it to outlines')
  if (/[\s"'/]on[a-z]+\s*=/i.test(svg)) problems.push('event handler attribute')
  if (/@import/i.test(svg)) problems.push('@import')
  for (const [, , value = ''] of svg.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gis)) {
    if (!value.trim().startsWith('#')) problems.push('link that leaves the file')
  }
  if (/\bhref\s*=\s*[^"'\s]/i.test(svg)) problems.push('unquoted href')
  for (const [, value = ''] of svg.matchAll(/url\(\s*["']?([^"')]*)/gi)) {
    if (!value.trim().startsWith('#')) problems.push('url() that leaves the file')
  }
  if (problems.length > 0) {
    throw new Error(`The SVG contains: ${[...new Set(problems)].join('; ')}. Clean the file and try again.`)
  }
}

async function load(path: string): Promise<Source> {
  const bytes = await readFile(path)
  if (bytes.length > MAX_FILE_BYTES) throw new Error(`${path} is larger than 5 MB.`)

  const isSvg = extname(path).toLowerCase() === '.svg'
  let picture: Sharp
  if (isSvg) {
    assertSafeSvg(bytes.toString('utf8'))
    const { width = 0, height = 0 } = await sharp(bytes).metadata()
    const longest = Math.max(width, height)
    if (longest === 0) throw new Error(`${path} needs a viewBox.`)
    const density = Math.min(100_000, Math.max(1, (72 * RENDER_SIZE) / longest))
    picture = sharp(bytes, { density }).resize(RENDER_SIZE, RENDER_SIZE, { fit: 'inside' })
  } else {
    const { format, width = 0, height = 0 } = await sharp(bytes).metadata()
    if (format !== 'png') throw new Error(`${path} must be an SVG or a PNG.`)
    if (Math.max(width, height) < MIN_PNG_SIZE) {
      throw new Error(`${path} is ${width}x${height}. Use at least ${MIN_PNG_SIZE}px, or better an SVG.`)
    }
    picture = sharp(bytes)
  }

  let image = await picture.ensureAlpha().toColourspace('srgb').png().toBuffer()
  if ((await sharp(image).stats()).isOpaque) {
    console.warn(`Note: ${path} has no transparency, so its own background stays visible in every icon.`)
  } else {
    image = await sharp(image)
      .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
      .png()
      .toBuffer()
  }
  const { width = 0, height = 0 } = await sharp(image).metadata()
  return { bytes, isSvg, image, width, height }
}

/** Centres the artwork on a square. `fill` is the share of the side used by the longest edge. */
async function square(source: Source, size: number, fill: number, background?: string): Promise<Buffer> {
  const scale = (size * fill) / Math.max(source.width, source.height)
  const width = Math.max(1, Math.round(source.width * scale))
  const height = Math.max(1, Math.round(source.height * scale))
  const artwork = await sharp(source.image).resize(width, height, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer()
  const canvas = sharp({
    create: { width: size, height: size, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } },
  }).composite([{ input: artwork, left: Math.floor((size - width) / 2), top: Math.floor((size - height) / 2) }])
  const flat = background ? sharp(await canvas.png().toBuffer()).flatten({ background }) : canvas
  return flat.png({ compressionLevel: 9 }).toBuffer()
}

/** Maskable icons keep the artwork inside a circle 80% as wide as the icon. */
function maskableFill(source: Source): number {
  return (0.8 * Math.max(source.width, source.height)) / Math.hypot(source.width, source.height)
}

/** Packs PNG images into one .ico file. */
export function toIco(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, png }, index) => {
    const at = 6 + 16 * index
    header.writeUInt8(size >= 256 ? 0 : size, at)
    header.writeUInt8(size >= 256 ? 0 : size, at + 1)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(png.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += png.length
  })
  return Buffer.concat([header, ...images.map((image) => image.png)])
}

export async function buildIcons(options: IconOptions): Promise<Map<string, Buffer>> {
  const master = await load(options.master)
  const small = options.small ? await load(options.small) : master
  const pick = (size: number): Source => (size <= 32 ? small : master)
  const files = new Map<string, Buffer>()

  if (master.isSvg) files.set('favicon.svg', small.isSvg ? small.bytes : master.bytes)
  const ico: { size: number; png: Buffer }[] = []
  for (const size of [16, 32, 48]) ico.push({ size, png: await square(pick(size), size, 1) })
  files.set('favicon.ico', toIco(ico))

  files.set('apple-touch-icon.png', await square(master, 180, 0.76, options.background))
  files.set('icons/icon-192.png', await square(master, 192, 0.92))
  files.set('icons/icon-512.png', await square(master, 512, 0.92))
  files.set('icons/maskable-512.png', await square(master, 512, maskableFill(master), options.background))

  const icon = (src: string, sizes: string, purpose: string): object => ({ src, sizes, type: 'image/png', purpose })
  const manifest = {
    name: options.name,
    short_name: options.name,
    icons: [
      icon('/icons/icon-192.png', '192x192', 'any'),
      icon('/icons/icon-512.png', '512x512', 'any'),
      icon('/icons/maskable-512.png', '512x512', 'maskable'),
    ],
    background_color: options.background,
    theme_color: options.background,
    display: 'browser',
  }
  files.set('site.webmanifest', Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`))

  if (options.profile === 'outlook-addin') {
    for (const size of [16, 20, 24, 32, 40, 48, 64, 80, 128]) {
      files.set(`icons/outlook-${size}.png`, await square(pick(size), size, size <= 16 ? 1 : 0.92))
    }
  }
  return files
}

async function inputHash(options: IconOptions): Promise<string> {
  const { background, name, profile } = options
  const parts = [sha256(await readFile(options.master)), options.small ? sha256(await readFile(options.small)) : '']
  return sha256(JSON.stringify([GENERATOR, ...parts, background, name, profile]))
}

async function readLock(out: string): Promise<Lock | undefined> {
  if (!existsSync(LOCK_FILE)) return undefined
  const lock = JSON.parse(await readFile(LOCK_FILE, 'utf8')) as Lock
  return lock.out === out ? lock : undefined
}

/** Compares hashes instead of drawing again, because pixels can differ slightly between platforms. */
export async function checkIcons(options: IconOptions): Promise<string[]> {
  const lock = await readLock(options.out)
  if (!lock) return [`${LOCK_FILE} is missing or belongs to another output folder`]
  const problems: string[] = []
  if (lock.input !== (await inputHash(options))) problems.push('The master or the options changed')
  for (const [file, hash] of Object.entries(lock.files)) {
    const path = join(options.out, file)
    if (!existsSync(path)) problems.push(`${file} is missing`)
    else if (sha256(await readFile(path)) !== hash) problems.push(`${file} was changed by hand`)
  }
  return problems
}

export async function writeIcons(options: IconOptions): Promise<string[]> {
  const files = await buildIcons(options)
  const known = (await readLock(options.out))?.files ?? {}
  if (!options.force) {
    const foreign = [...files.keys()].filter((file) => !(file in known) && existsSync(join(options.out, file)))
    if (foreign.length > 0) throw new Error(`These files exist already: ${foreign.join(', ')}. Use --force to replace them.`)
  }
  const lock: Lock = { generator: GENERATOR, out: options.out, input: await inputHash(options), files: {} }
  for (const [file, data] of files) {
    const path = join(options.out, file)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, data)
    lock.files[file] = sha256(data)
  }
  await writeFile(LOCK_FILE, `${JSON.stringify(lock, null, 2)}\n`)
  return [...files.keys()]
}

/** The output folder, following links, must stay inside the project. */
function assertInsideProject(out: string): void {
  let existing = resolve(out)
  while (!existsSync(existing)) existing = dirname(existing)
  const path = relative(realpathSync(process.cwd()), realpathSync(existing))
  if (path.startsWith('..') || isAbsolute(path)) throw new Error('--out must be inside the current folder.')
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      master: { type: 'string' },
      small: { type: 'string' },
      out: { type: 'string', default: 'public' },
      background: { type: 'string', default: '#F4F4F4' },
      name: { type: 'string', default: 'Minerva' },
      profile: { type: 'string', default: 'app' },
      check: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
    },
  })
  const { master, small, out, background, name, profile, check, force } = values
  if (!master) throw new Error('Pass the master file with --master.')
  if (!/^#[0-9a-f]{6}$/i.test(background)) throw new Error('--background must look like #F4F4F4.')
  if (profile !== 'app' && profile !== 'outlook-addin') throw new Error('--profile must be app or outlook-addin.')
  assertInsideProject(out)

  const options: IconOptions = { master, small, out, background, name, profile, force }
  if (check) {
    const problems = await checkIcons(options)
    if (problems.length > 0) throw new Error(`Icons are out of date:\n- ${problems.join('\n- ')}`)
    console.log('Icons are up to date.')
    return
  }
  const files = await writeIcons(options)
  console.log(`Wrote ${files.length} files to ${out}:\n- ${files.join('\n- ')}`)
}

if (import.meta.main ?? process.argv[1]?.endsWith('generate-icons.ts')) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
