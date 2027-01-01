#!/usr/bin/env node
/*
 * Finds links that lead nowhere in every Markdown page of the repository, and pictures that nothing
 * shows. It reads files only and asks no other site, so it gives the same answer everywhere.
 *
 *   node scripts/check-links.ts
 *
 * Checked: files, folders and headings (`#name`), also behind the full address of this repository on
 * the main branch. Not checked: other sites, addresses with a tag or a commit, and links to a story.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, posix, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { withoutComments } from './lib/markdown-sections.ts'

/** A file, with its path from the root of the repository. Only pages and code need their text. */
export interface RepositoryFile {
  readonly path: string
  readonly text: string
}

const PAGE = /\.mdx?$/
const PICTURE = /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i
const CODE = /\.([cm]?[jt]sx?|css|html|mdx)$/
const OWN =
  /https:\/\/(?:github\.com\/AlexisRoe\/minerva-ui-lib\/(?:blob|tree)\/main|raw\.githubusercontent\.com\/AlexisRoe\/minerva-ui-lib\/main)\/([^\s)"'<>`]+)/g

/**
 * The owner's originals, the icons `init` gives an app, and the screens that `pnpm check:pictures`
 * compares. Scripts read them as whole folders, and that check fails for a screen nobody lists.
 */
const PICTURES_ELSEWHERE = ['packages/ui/assets/', 'packages/ui/templates/public/', 'tests/pictures/']

/** Pages of GitHub that a file reaches relative to its own address there. */
const ON_GITHUB = new Set(['../../security/advisories/new'])

const blank = (text: string): string => text.replace(/[^\n]/g, ' ')

/** The page without code blocks and comments. Every line stays where it was. */
function prose(text: string): string {
  const visible = text.replace(/^( *)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ *\2[^\n]*$/gm, blank).replace(/<!--[\s\S]*?-->/g, blank)
  return withoutComments(visible)
}

/** What the headings of a page are called in an address, as GitHub does it. */
export function anchorsOf(text: string): Set<string> {
  const anchors = new Set<string>()
  const page = prose(text)
  for (const [, title = ''] of page.matchAll(/^#{1,6} +(.+?)(?: +#+)? *$/gm)) {
    const words = title.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').split('<')
    const name = words
      // Without elements: only what follows the end of each tag.
      .map((part, index) => (index === 0 ? part : part.slice(part.indexOf('>') + 1)))
      .join('')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
      .replaceAll(' ', '-')
    let unique = name
    for (let count = 1; anchors.has(unique); count++) unique = `${name}-${count}`
    anchors.add(unique)
  }
  for (const [, id = ''] of page.matchAll(/<\w+[^>]*\s(?:id|name)="([^"]+)"/g)) anchors.add(id)
  return anchors
}

interface Target {
  readonly address: string
  readonly line: number
  /** Whether the address starts at the root and not at the page. */
  readonly fromRoot: boolean
}

function targetsOf(text: string): Target[] {
  const page = prose(text).replace(/(`+)(?!`)[^\n]*?[^`\n]\1(?!`)/g, blank)
  const found: Target[] = []
  const add = (pattern: RegExp, fromRoot = false): void => {
    for (const match of page.matchAll(pattern)) {
      const written = match[1] ?? ''
      // An address in running text may stand at the end of a sentence.
      const address = fromRoot ? written.replace(/[.,;:]+$/, '') : written
      found.push({ address, line: page.slice(0, match.index).split('\n').length, fromRoot })
    }
  }
  add(/\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^)]*)?\s*\)/g)
  add(/^ {0,3}\[[^\]]+\]:\s*<?([^\s>]+)/gm)
  add(/<\w+[^>]*\s(?:href|src)="([^"]+)"/g)
  add(OWN, true)
  return found
}

/** The addresses in quotes in a piece of code that start at its own folder. */
const importsOf = (text: string): string[] => [...text.matchAll(/["'`(](\.{1,2}\/[^"'`)\s?#]+)/g)].map(([, address = '']) => address)

/**
 * Problems in words for the person who fixes them.
 * @param files - every file of the repository
 */
export function checkRepository(files: readonly RepositoryFile[]): string[] {
  const texts = new Map(files.map(({ path, text }) => [path, text]))
  const folders = new Set(['.'])
  for (const { path } of files) for (let folder = posix.dirname(path); folder !== '.'; folder = posix.dirname(folder)) folders.add(folder)

  const used = new Set<string>()
  const problems: string[] = []
  const anchors = new Map<string, Set<string>>()

  for (const { path, text } of files) {
    if (CODE.test(path)) for (const address of importsOf(text)) used.add(posix.join(posix.dirname(path), address))
    if (!PAGE.test(path)) continue
    for (const { address, line, fromRoot } of targetsOf(text)) {
      // Another site, a story in Storybook, or a gap to fill in a template.
      if (/^([a-z][a-z\d+.-]*:|\/\/|\?)/i.test(address) || address.includes('NNNN') || ON_GITHUB.has(address)) continue
      const [file = '', anchor] = decodeURI(address).split('#')
      const target = file === '' ? path : posix.join(fromRoot ? '.' : posix.dirname(path), file).replace(/\/$/, '')
      const content = texts.get(target)
      used.add(target)
      if (content === undefined && !folders.has(target)) problems.push(`${path}:${line}: ${target} does not exist.`)
      else if (anchor && content !== undefined && PAGE.test(target)) {
        const known = anchors.get(target) ?? anchorsOf(content)
        anchors.set(target, known)
        if (!known.has(anchor)) problems.push(`${path}:${line}: ${target} has no heading #${anchor}.`)
      }
    }
  }

  const unused = files.filter(({ path }) => PICTURE.test(path) && !used.has(path) && !PICTURES_ELSEWHERE.some((folder) => path.startsWith(folder)))
  return [...problems, ...unused.map(({ path }) => `${path} is used nowhere. Delete it, or show it.`)]
}

/* Installed, built and written by tools. Of the folders with a dot, only two hold files of ours. */
const SKIP = /^(node_modules|dist|dist-size|dist-headers|storybook-static|coverage|picture-check|\..+)$/
const DOTTED = new Set(['.github', '.storybook'])

function readFiles(folder: string, root: string): RepositoryFile[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) return SKIP.test(entry.name) && !DOTTED.has(entry.name) ? [] : readFiles(path, root)
    if (!entry.isFile()) return []
    const text = PAGE.test(entry.name) || CODE.test(entry.name) ? readFileSync(path, 'utf8') : ''
    return [{ path: relative(root, path).replaceAll('\\', '/'), text }]
  })
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const files = readFiles(root, root)
  const problems = checkRepository(files)
  if (problems.length > 0) {
    console.error(`${problems.join('\n')}\n\n${problems.length} broken links or unused pictures.`)
    process.exitCode = 1
  } else
    console.log(
      `${files.filter(({ path }) => PAGE.test(path)).length} pages read: every link inside the repository leads somewhere, and every picture is used.`,
    )
}
