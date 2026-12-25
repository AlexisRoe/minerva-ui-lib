/*
 * `minerva-ui-lib icons`: every icon an app needs, from one master file (spec 6.6). It makes no
 * network request, and checks the master instead of repairing it, because favicon.svg is published.
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import type { Sharp } from 'sharp'
import { packageManagerOf } from './package-manager.ts'
import { insideProject, UsageError, writeInside } from './project.ts'
import { assertSafeSvg } from './safe-svg.ts'

/** Lives in the project root, not in the public folder. Commit it. */
const LOCK_FILE = 'icons.lock.json'
const RENDER_SIZE = 2048
const MIN_PNG_SIZE = 1024
const MAX_FILE_BYTES = 5 * 1024 * 1024
/** Generator version. Raise it when the output changes for the same input. */
const GENERATOR = 2
/** The proportions of the owner's app tile (assets/logo/minerva-app-tile.svg), as shares of its side. */
const TILE_FILL = 0.62
const TILE_RADIUS = 115 / 512

/** Where the app runs. `outlook-addin` adds the sizes Outlook asks for. */
export type Profile = 'app' | 'outlook-addin'

/** What to draw, and where to put it. Paths are relative to `root`. */
export interface IconOptions {
  /** The project folder. Nothing is written outside it. */
  root: string
  /** An SVG, or a PNG of at least 1024px. */
  master: string
  /** Simplified drawing for 32px and below. Defaults to the master. */
  small?: string | undefined
  /** The folder the web server publishes, such as `public`. */
  out: string
  /** Fill behind the icons that must be opaque, as `#FFFFFF`. */
  background: string
  /**
   * Paints the artwork white on a tile in this colour, as `#242424`, for home screens and installed
   * apps. Those icons are fixed pictures: unlike the favicon, they cannot react to a dark screen.
   */
  tile?: string | undefined
  /** The app's name in the web manifest. */
  name: string
  profile: Profile
  /** Replaces files the generator did not create. */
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
  /** Has a background of its own, so it is visible everywhere. */
  opaque: boolean
  /** High-resolution PNG, with transparent edges removed. */
  image: Buffer
  width: number
  height: number
}

const sha256 = (data: Buffer | string): string => createHash('sha256').update(data).digest('hex')

/** `sharp` is an optional peer: only projects that draw icons need its 20 MB. */
async function loadSharp(): Promise<typeof import('sharp').default> {
  try {
    return (await import('sharp')).default
  } catch (error) {
    throw new Error(
      `Drawing icons needs the package "sharp". Install it with: ${packageManagerOf(process.cwd()).addDev} sharp\n(${(error as Error).message.split('\n')[0]})`,
    )
  }
}

async function load(path: string): Promise<Source> {
  const sharp = await loadSharp()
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
  const opaque = (await sharp(image).stats()).isOpaque
  if (opaque) {
    console.warn(`Note: ${path} has no transparency, so its own background stays visible in every icon.`)
  } else {
    image = await sharp(image)
      .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
      .png()
      .toBuffer()
  }
  const { width = 0, height = 0 } = await sharp(image).metadata()
  return { bytes, isSvg, opaque, image, width, height }
}

/** Artwork in several colours, with its own background or its own styles would be a blot in white. */
function canBeWhite(svg: string, opaque: boolean): boolean {
  const paints = new Set([...svg.matchAll(/\b(?:fill|stroke|stop-color)\s*=\s*(["'])(.*?)\1/gi)].map((match) => (match[2] ?? '').trim().toLowerCase()))
  paints.delete('none')
  return !opaque && paints.size <= 1 && !/<style\b|\sstyle\s*=/i.test(svg)
}

/**
 * The favicon, with one rule that paints the artwork white on dark browser tabs (ADR 0017). Artwork
 * that cannot be white stays as it is.
 */
export function withDarkMode(svg: string, opaque = false): string {
  if (!canBeWhite(svg, opaque)) return svg
  const rule = '<style>@media(prefers-color-scheme:dark){svg:not([fill]),[fill]:not([fill=none]){fill:#fff}[stroke]:not([stroke=none]){stroke:#fff}}</style>'
  return svg.replace(/<svg\b(?:[^>"']|"[^"]*"|'[^']*')*>/, (tag) => tag + rule)
}

/** Centres the artwork on a square. `fill` is the share of the side used by the longest edge. */
async function square(source: Source, size: number, fill: number, background?: string): Promise<Buffer> {
  const sharp = await loadSharp()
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

/** The same drawing in white. Its edges stay as smooth as they were. */
async function inWhite(source: Source): Promise<Source> {
  const sharp = await loadSharp()
  const image = await sharp(source.image).ensureAlpha().linear([0, 0, 0, 1], [255, 255, 255, 0]).png().toBuffer()
  return { ...source, image }
}

/** Cuts round corners. Phones do this themselves, a taskbar does not. */
async function rounded(icon: Buffer, size: number): Promise<Buffer> {
  const sharp = await loadSharp()
  const shape = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * TILE_RADIUS}"/></svg>`,
  )
  return sharp(icon)
    .ensureAlpha()
    .composite([{ input: shape, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer()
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

/** Draws every file, by its path in the output folder. Writes nothing. */
export async function buildIcons(options: IconOptions): Promise<Map<string, Buffer>> {
  const master = await load(resolve(options.root, options.master))
  const small = options.small ? await load(resolve(options.root, options.small)) : master
  if (options.tile && !(master.isSvg && canBeWhite(master.bytes.toString('utf8'), master.opaque))) {
    throw new Error(`--tile needs an SVG in one colour, without a background or styles of its own. ${options.master} would become a white blot.`)
  }
  const pick = (size: number): Source => (size <= 32 ? small : master)
  const files = new Map<string, Buffer>()

  if (master.isSvg) {
    const favicon = small.isSvg ? small : master
    files.set('favicon.svg', Buffer.from(withDarkMode(favicon.bytes.toString('utf8'), favicon.opaque)))
  }
  const ico: { size: number; png: Buffer }[] = []
  for (const size of [16, 32, 48]) ico.push({ size, png: await square(pick(size), size, 1) })
  files.set('favicon.ico', toIco(ico))

  const { tile } = options
  if (tile) {
    const white = await inWhite(master)
    files.set('apple-touch-icon.png', await square(white, 180, TILE_FILL, tile))
    for (const size of [192, 512]) files.set(`icons/icon-${size}.png`, await rounded(await square(white, size, TILE_FILL, tile), size))
    files.set('icons/maskable-512.png', await square(white, 512, maskableFill(master), tile))
  } else {
    files.set('apple-touch-icon.png', await square(master, 180, 0.76, options.background))
    for (const size of [192, 512]) files.set(`icons/icon-${size}.png`, await square(master, size, 0.92))
    files.set('icons/maskable-512.png', await square(master, 512, maskableFill(master), options.background))
  }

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
  const { root, background, name, profile, tile } = options
  const parts = [sha256(await readFile(resolve(root, options.master))), options.small ? sha256(await readFile(resolve(root, options.small))) : '']
  return sha256(JSON.stringify([GENERATOR, ...parts, background, name, profile, ...(tile ? [tile] : [])]))
}

async function readLock({ root, out }: IconOptions): Promise<Lock | undefined> {
  const path = join(root, LOCK_FILE)
  if (!existsSync(path)) return undefined
  const lock = JSON.parse(await readFile(path, 'utf8')) as Lock
  return lock.out === out ? lock : undefined
}

/** Compares hashes instead of drawing again, because pixels can differ slightly between platforms. */
export async function checkIcons(options: IconOptions): Promise<string[]> {
  const lock = await readLock(options)
  if (!lock) return [`${LOCK_FILE} is missing or belongs to another output folder`]
  const problems: string[] = []
  if (lock.input !== (await inputHash(options))) problems.push('The master or the options changed')
  for (const [file, hash] of Object.entries(lock.files)) {
    const path = resolve(options.root, options.out, file)
    if (!existsSync(path)) problems.push(`${file} is missing`)
    else if (sha256(await readFile(path)) !== hash) problems.push(`${file} was changed by hand`)
  }
  return problems
}

/** Draws and writes every file, and the lock file. Checks every path before it writes the first one. */
export async function writeIcons(options: IconOptions): Promise<string[]> {
  const files = await buildIcons(options)
  const known = (await readLock(options))?.files ?? {}
  if (!options.force) {
    const foreign = [...files.keys()].filter((file) => !(file in known) && existsSync(resolve(options.root, options.out, file)))
    if (foreign.length > 0) throw new Error(`These files exist already: ${foreign.join(', ')}. Use --force to replace them.`)
  }
  const lock: Lock = { generator: GENERATOR, out: options.out, input: await inputHash(options), files: {} }
  for (const file of [LOCK_FILE, ...[...files.keys()].map((name) => join(options.out, name))]) insideProject(options.root, file)
  for (const [file, data] of files) {
    writeInside(options.root, join(options.out, file), data)
    lock.files[file] = sha256(data)
  }
  writeInside(options.root, LOCK_FILE, `${JSON.stringify(lock, null, 2)}\n`)
  return [...files.keys()]
}

/**
 * The `icons` command.
 * @param args - the arguments after `icons`
 * @param root - the project folder
 */
export async function icons(args: readonly string[], root: string): Promise<number> {
  const { values } = parseArgs({
    args: [...args],
    options: {
      master: { type: 'string' },
      small: { type: 'string' },
      out: { type: 'string', default: 'public' },
      background: { type: 'string', default: '#FFFFFF' },
      tile: { type: 'string' },
      name: { type: 'string', default: 'Minerva' },
      profile: { type: 'string', default: 'app' },
      check: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
    },
  })
  const { master, small, background, tile, name, profile, check, force } = values
  if (!master) throw new UsageError('Pass the master file with --master.')
  if (!/^#[0-9a-f]{6}$/i.test(background)) throw new UsageError('--background must look like #FFFFFF.')
  if (tile !== undefined && !/^#[0-9a-f]{6}$/i.test(tile)) throw new UsageError('--tile must look like #242424.')
  if (profile !== 'app' && profile !== 'outlook-addin') throw new UsageError('--profile must be app or outlook-addin.')
  insideProject(root, values.out)
  // One spelling in the lock file, whatever the operating system or a trailing slash.
  const out = values.out.replaceAll('\\', '/').replace(/(?<=.)\/+$/, '')

  const options: IconOptions = { root, master, small, out, background, tile, name, profile, force }
  if (check) {
    const problems = await checkIcons(options)
    if (problems.length > 0) throw new Error(`Icons are out of date:\n- ${problems.join('\n- ')}\nRun the same command without --check.`)
    console.log('Icons are up to date.')
    return 0
  }
  const files = await writeIcons(options)
  console.log(`Wrote ${files.length} files to ${out}:\n- ${files.join('\n- ')}`)
  return 0
}
