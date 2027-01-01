/*
 * The rules for documents (docs/guides/documentation.md, ADR 0062): the Open Knowledge Format 0.3, and
 * what this repository adds to it, such as its list of types. `pnpm check:knowledge` uses them.
 */
import { posix } from 'node:path'
import { parseDocument, stringify } from 'yaml'
import { splitDocument } from './front-matter.ts'
import { prose, withoutInlineCode } from './markdown-sections.ts'

/** What a document can be. The guide explains each one; add a new one in both places. */
export const TYPES = ['Guide', 'Decision Record', 'Release Notes', 'Spec', 'Component', 'Hook', 'Design', 'Threat Model', 'Article'] as const

const VERSION = '0.3'
const STATUS = ['draft', 'stable', 'deprecated']

/** Files beside the documents that other tools read. They have no header. */
const EXEMPT = new Set(['README.md', 'SKILL.md'])
const TEMPLATE = /(^|\/)(TEMPLATE|0000-template)\.md$/
/** Gaps of our templates. */
const GAP = /YYYY|NNNN|vX\.Y\.Z|<(title|GitHub name|One sentence)\b/

/** A file, with its path from the folder that is checked. */
export interface KnowledgeFile {
  readonly path: string
  readonly text: string
}

type Mapping = Readonly<Record<string, unknown>>
const isMapping = (value: unknown): value is Mapping => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
const isAbsent = (value: unknown): boolean => value === undefined
/** The format allows one entry without a list around it. */
const listOf = (value: unknown): readonly unknown[] => (isAbsent(value) ? [] : Array.isArray(value) ? value : [value])

/** The values of a header, or why it cannot be read. */
function read(header: string): { values: Mapping } | { problem: string } {
  const document = parseDocument(header, { version: '1.2', schema: 'core', uniqueKeys: true })
  // A warning is a tag such as `!mine`, which the format advises against.
  const [found] = [...document.errors, ...document.warnings]
  if (found) return { problem: `The header is not valid YAML: ${found.message.split('\n')[0]?.replace(/:$/, '')}.` }
  const values: unknown = document.toJS()
  return isMapping(values) ? { values } : { problem: 'The header is not a list of keys and values.' }
}

/** A date, or a date with a time and its zone (RFC 3339). */
function isDate(value: unknown): boolean {
  const parts = typeof value === 'string' && /^(\d{4}-\d{2}-\d{2})(T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d))?$/i.exec(value)
  if (!parts) return false
  const day = new Date(`${parts[1]}T00:00:00Z`)
  // 30 February would become 2 March.
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(parts[1] ?? ' ')
}

function dateProblem(key: string, value: unknown): string[] {
  return isDate(value) ? [] : [`\`${key}\` is not a date such as "2027-01-31T12:00:00Z" or "2027-01-31".`]
}

function nameProblem(key: string, value: unknown): string[] {
  if (!isText(value)) return [`\`${key}\` names nobody.`]
  if (value.includes('@')) return [`\`${key}\` looks like an email address. Write the GitHub name, such as "human:octocat".`]
  const known = value.startsWith('human:') ? /^human:[a-z\d]+(-[a-z\d]+)*$/i.test(value) : /^([a-z][a-z\d+.-]*:[^\s/]\S*|[\w.-]+\/[\w./-]*\w)$/i.test(value)
  return known ? [] : [`\`${key}\` is no name such as "human:octocat" for a person, or "claude-code/claude-opus-5-6" for an agent.`]
}

function eventProblems(key: string, value: unknown, needsDate: boolean): string[] {
  if (!isMapping(value)) return [`\`${key}\` needs \`by\` and \`at\`.`]
  return [...nameProblem(`${key}.by`, value.by), ...(needsDate || !isAbsent(value.at) ? dateProblem(`${key}.at`, value.at) : [])]
}

function sourceProblems(value: unknown): { problems: string[]; ids: Set<string> } {
  const ids = new Set<string>()
  const problems: string[] = []
  for (const source of listOf(value)) {
    if (!isMapping(source) || !isText(source.resource)) {
      problems.push('An entry of `sources` has no `resource`.')
      continue
    }
    if (!isAbsent(source.id)) {
      if (!isText(source.id) || !/^[\w-]+$/.test(source.id)) problems.push(`The \`id\` of the source ${source.resource} is not a short name such as \`okf\`.`)
      else if (ids.has(source.id)) problems.push(`Two sources have the \`id\` ${source.id}.`)
      else ids.add(source.id)
    }
    if (!isAbsent(source.author)) problems.push(...nameProblem('sources.author', source.author))
    if (!isAbsent(source.last_modified)) problems.push(...dateProblem('sources.last_modified', source.last_modified))
  }
  return { problems, ids }
}

/** Each footnote has an entry in `sources`, and its line below the text. */
function footnoteProblems(body: string, ids: ReadonlySet<string>): string[] {
  const text = withoutInlineCode(prose(body))
  const explained = new Set([...text.matchAll(/^ {0,3}\[\^([^\]\s]+)\]:/gm)].map(([, id = '']) => id))
  const used = new Set([...text.matchAll(/\[\^([^\]\s]+)\]/g)].map(([, id = '']) => id))
  return [...used].flatMap((id) => [
    ...(ids.has(id) ? [] : [`The footnote [^${id}] has no entry with this \`id\` in \`sources\`.`]),
    ...(explained.has(id) ? [] : [`The footnote [^${id}] is not explained. Add a line "[^${id}]: <title of the source>".`]),
  ])
}

const plainTitle = (title: string): string => title.replaceAll('`', '').trim()

function documentProblems(path: string, text: string, paths: ReadonlySet<string>): string[] {
  const { header, body } = splitDocument(text)
  if (header === undefined) return ['It has no header. See docs/guides/documentation.md.']
  const found = read(header)
  if ('problem' in found) return [found.problem]
  const { type, title, description, tags, status, generated, verified, stale_after, sources, superseded_by } = found.values
  const problems: string[] = []

  if (isAbsent(type) || type === null || type === '') problems.push(`It has no type. Use one of: ${TYPES.join(', ')}.`)
  else if (!TYPES.some((known) => known === type)) problems.push(`"${String(type)}" is no type of ours. Use one of: ${TYPES.join(', ')}.`)

  const heading = /^# +(.+?) *$/m.exec(prose(body))?.[1]
  if (!isAbsent(title) && (!isText(title) || (heading !== undefined && plainTitle(title) !== plainTitle(heading))))
    problems.push(`The title in the header is not the title of the page, "${heading ?? ''}".`)
  if (!isAbsent(description) && !isText(description)) problems.push('The description is empty.')
  if (!isAbsent(tags) && !(Array.isArray(tags) && tags.every(isText))) problems.push('`tags` is not a list such as [forms, testing].')
  if (!isAbsent(status) && !STATUS.some((known) => known === status)) problems.push(`\`status\` is none of: ${STATUS.join(', ')}.`)
  if (!isAbsent(generated)) problems.push(...eventProblems('generated', generated, false))
  for (const event of listOf(verified)) problems.push(...eventProblems('verified', event, true))
  if (!isAbsent(stale_after)) problems.push(...dateProblem('stale_after', stale_after))

  const { problems: wrong, ids } = sourceProblems(sources)
  problems.push(...wrong, ...footnoteProblems(body, ids))

  if (!isAbsent(superseded_by)) {
    if (status !== 'deprecated') problems.push('It names its successor in `superseded_by`, so its status is deprecated.')
    const target = String(superseded_by)
    const file = target.startsWith('/') ? target.slice(1) : posix.join(posix.dirname(path), target)
    if (!paths.has(file)) problems.push(`The successor ${target} does not exist.`)
  }
  if (!TEMPLATE.test(path) && GAP.test(header)) problems.push('The header still has a gap of its template. Fill it in, or delete the line.')
  return problems
}

function indexProblems(path: string, text: string): string[] {
  const { header, body } = splitDocument(text)
  const problems: string[] = []
  if (path !== 'index.md') {
    if (header !== undefined || text.startsWith('---')) problems.push('An index.md below the root has no header.')
  } else if (header === undefined) problems.push(`It has no header with okf_version: "${VERSION}".`)
  else {
    const found = read(header)
    if ('problem' in found) problems.push(found.problem)
    else if (found.values.okf_version !== VERSION) problems.push(`It needs okf_version: "${VERSION}" in its header, in quotation marks.`)
  }
  const [before = '', ...sections] = prose(body).split(/^#{1,6} .*$/m)
  const entry = /^ {0,3}[-*+] +\[[^\]]+\]\([^)]+\)/m
  if (entry.test(before) || !sections.some((section) => entry.test(section)))
    problems.push('It lists nothing. Write a heading, and below it "- [Title](page.md): what it is about".')
  return problems
}

/**
 * Problems in words for the person who fixes them.
 * @param name - the folder, as it is named in the problems
 * @param files - every file in the folder
 */
export function checkKnowledge(name: string, files: readonly KnowledgeFile[]): string[] {
  const paths = new Set(files.map(({ path }) => path))
  const problems = files.flatMap(({ path, text }) => {
    const file = posix.basename(path)
    if (!file.endsWith('.md') || EXEMPT.has(file)) return []
    const found = file === 'index.md' ? indexProblems(path, text) : documentProblems(path, text, paths)
    return found.map((problem) => `${name}/${path}: ${problem}`)
  })
  return paths.has('index.md') ? problems : [`${name}/index.md is missing.`, ...problems]
}

/** The keys that `pnpm generate` writes in the pages of components and hooks. */
export interface GeneratedHeader {
  readonly type: (typeof TYPES)[number]
  readonly title: string
  readonly description: string
}

/** The page with these keys at the top of its header. Other keys stay exactly as they are written. */
export function withHeader(page: string, values: GeneratedHeader): string {
  const { header = '', body } = splitDocument(page)
  // A key at the start of a line, with the indented or empty lines that belong to it.
  const others = (header.match(/^\S[^\n]*\n(?:(?:[ \t][^\n]*)?\n)*/gm) ?? []).filter((block) => !/^(type|title|description):/.test(block))
  const own = Object.entries(values).map(([key, value]) => `${key}: ${stringify(value, { lineWidth: 0 })}`)
  return `---\n${[...own, ...others].join('')}---\n${body.startsWith('\n') ? '' : '\n'}${body}`
}
