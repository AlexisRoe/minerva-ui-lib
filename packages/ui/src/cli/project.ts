/* What the commands share: safe paths inside the project, and package.json. */
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

/** The parts of a package.json the commands look at. */
export interface Manifest {
  name?: string
  type?: string
  version?: string
  packageManager?: string
  workspaces?: unknown
  /** Install scripts that npm may run. */
  allowScripts?: Record<string, boolean>
  scripts?: Record<string, string>
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

/** A mistake in how a command was called. The CLI adds how to use it, and exits with 2. */
export class UsageError extends Error {}

const present = (path: string): boolean => lstatSync(path, { throwIfNoEntry: false }) !== undefined

/**
 * Stops if writing to a path would leave the project, also through a link.
 * @param root - the project folder
 * @param target - the path to write, absolute or relative to the project
 * @returns the absolute path
 */
export function insideProject(root: string, target: string): string {
  const path = resolve(root, target)
  // The deepest part that exists. A link to nowhere counts, because writing would follow it.
  let existing = path
  while (!present(existing)) existing = dirname(existing)
  let real: string
  try {
    real = realpathSync(existing)
  } catch {
    throw new Error(`${target} is a link to something that does not exist. Remove the link and try again.`)
  }
  const way = relative(realpathSync(root), real)
  if (way === '..' || way.startsWith(`..${sep}`) || isAbsolute(way)) {
    throw new Error(`${target} is outside the project, or a link that leads outside. Nothing was written there.`)
  }
  return path
}

/**
 * Writes one file inside the project, with its folders.
 * @param root - the project folder
 * @param target - the path, relative to the project
 * @param data - the content
 */
export function writeInside(root: string, target: string, data: Buffer | string): void {
  const path = insideProject(root, target)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, data)
}

/**
 * Reads a package.json, or returns undefined if there is none.
 * @param folder - the folder it is in
 */
export function readManifest(folder: string): Manifest | undefined {
  const path = join(folder, 'package.json')
  if (!existsSync(path)) return undefined
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as Manifest
  } catch (error) {
    throw new Error(`${path} is not valid JSON: ${(error as Error).message}`)
  }
}

/**
 * The nearest folder that holds a file, from a folder upwards. For files of a workspace the app is part of.
 * @param folder - where to start
 * @param file - the file name
 */
export function findUp(folder: string, file: string): string | undefined {
  for (let current = resolve(folder); ; current = dirname(current)) {
    if (existsSync(join(current, file))) return current
    if (dirname(current) === current) return undefined
  }
}

/**
 * Whether a version is one exact version, or comes from the workspace, where it is checked there.
 * @param version - as written in package.json
 */
export function isPinned(version: string): boolean {
  if (/^(workspace|catalog):/.test(version) || /^file:\.pack\/[\w.-]+\.tgz$/.test(version)) return true
  return /^(npm:(@[^/]+\/)?[^@]+@)?\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/.test(version)
}
