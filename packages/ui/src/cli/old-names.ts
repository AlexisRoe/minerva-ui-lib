/*
 * Names that version 1.0.0 removed or gave another meaning. No compiler, linter or build reports
 * them: a class without CSS is silent. Code is parsed and not searched as text, so that comments and
 * sentences about a class raise no alarm.
 */

/** Why an old name is a problem, and what to write instead. */
interface Replacement {
  reason: string
  fix: string
}

const WEIGHT: Replacement = {
  reason: 'Since 1.0.0 it is as heavy as font-bold.',
  fix: 'Write <Text size="name"> for names, <Text size="data"> for values, or font-bold',
}
const FONT: Replacement = { reason: 'It has no CSS since 1.0.0.', fix: 'Write font-body, or remove it: this is the default font' }
const ground = (now: string): Replacement => ({
  reason: `The ground is called "${now}" since 1.0.0, and the old name has no effect.`,
  fix: `Write "${now}"`,
})
const GROUNDS: Record<string, Replacement> = { paper: ground('light'), night: ground('dark') }

/** Only names that nobody else uses. An app may well have its own `panel` or `shadow-md`. */
const CLASSES: Record<string, Replacement & { token: string }> = {
  'font-medium': { ...WEIGHT, token: 'font-weight-medium' },
  'font-semibold': { ...WEIGHT, token: 'font-weight-semibold' },
  'font-ui': { ...FONT, token: 'font-ui' },
  'font-interface': { ...FONT, token: 'font-interface' },
  'rounded-tool': { reason: 'It has no CSS since 1.0.0.', fix: 'Remove it: corners are square', token: 'radius-tool' },
  'shadow-card-ring': { reason: 'It has no CSS since 1.0.0.', fix: 'Write shadow-card', token: 'shadow-card-ring' },
}
const IMPORTS: Record<string, Replacement> = {
  'minerva-ui-lib/minerva/eyebrow-pill': {
    reason: 'This import is gone since 1.0.0.',
    fix: "Write import { Eyebrow } from 'minerva-ui-lib/minerva/eyebrow'",
  },
}

/** One place that uses an old name. */
export interface OldName extends Replacement {
  file: string
  line: number
  name: string
}

/** Receives what a file uses: the offset in its text, the name and its replacement. */
type Report = (at: number, name: string, replacement: Replacement) => void

const blank = (text: string): string => text.replace(/[^\r\n]/g, ' ')
const withoutCssComments = (css: string): string =>
  css.replace(/\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, (part) => (part.startsWith('/*') ? blank(part) : part))

/** Selectors and variants for a ground: `[data-ground="night"]`, `data-[ground=night]:p-4`. */
function groundSelectors(text: string, start: number, report: Report): void {
  for (const { index, 1: name = '' } of text.matchAll(/(?:(?<![\w-])data-|data-\[)ground\s*=\s*\\?["']?(paper|night)\b/g)) {
    report(start + index, `data-ground="${name}"`, GROUNDS[name] as Replacement)
  }
}

/** Whole classes in a list, also behind variants and with a mark for "important". */
function classList(text: string, start: number, report: Report): void {
  for (const { 0: word, index } of text.matchAll(/\S+/g)) {
    const name = /^(?:.*:)?!?([a-z-]+)!?$/.exec(word)?.[1] ?? ''
    if (Object.hasOwn(CLASSES, name)) report(start + index, name, CLASSES[name] as Replacement)
  }
}

function inCss(css: string, report: Report): void {
  const text = withoutCssComments(css)
  groundSelectors(text, 0, report)
  for (const { 0: rule, index } of text.matchAll(/@apply\s[^;}]*/g)) classList(rule, index, report)
}

function inHtml(html: string, report: Report): void {
  const text = html.replace(/<!--[\s\S]*?(?:-->|$)|(?<=<script\b[^>]*>)[\s\S]*?(?=<\/script)/gi, blank)
  for (const tag of text.matchAll(/<[a-z][^\s>]*((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi)) {
    const attributes = tag.index + tag[0].length - 1 - (tag[1] ?? '').length
    for (const match of (tag[1] ?? '').matchAll(/([^\s"'=/]+)\s*=\s*("[^"]*"|'[^']*'|[^\s"']+)/g)) {
      const [whole, attribute = '', quoted = ''] = match
      const value = quoted.replace(/^["']|["']$/g, ' ')
      const at = attributes + match.index + whole.length - value.length
      const old = attribute.toLowerCase() === 'data-ground' ? value.trim() : ''
      if (Object.hasOwn(GROUNDS, old)) report(at, `data-ground="${old}"`, GROUNDS[old] as Replacement)
      if (attribute.toLowerCase() === 'class') {
        groundSelectors(value, at, report)
        classList(value, at, report)
      }
    }
  }
}

/** A part of the syntax tree. Every kind has other fields, so they are looked at one by one. */
interface Node {
  type: string
  start: number
  end: number
  [field: string]: unknown
}
const isNode = (value: unknown): value is Node => typeof value === 'object' && value !== null && typeof (value as Node).type === 'string'
const nodes = (value: unknown): Node[] => [value].flat().filter(isNode)
const textOf = (node: unknown): string | undefined => (isNode(node) && node.type === 'Literal' && typeof node.value === 'string' ? node.value : undefined)
/** The name of a variable, a property or an attribute. */
const nameOf = (node: unknown): string | undefined => (isNode(node) && typeof node.name === 'string' ? node.name : textOf(node))

/** The expressions a value can come from. The condition of `a ? b : c` is not one of them. */
function results(value: unknown): Node[] {
  if (!isNode(value)) return []
  if (value.type === 'ConditionalExpression') return [...results(value.consequent), ...results(value.alternate)]
  if (value.type === 'LogicalExpression') return [...(value.operator === '&&' ? [] : results(value.left)), ...results(value.right)]
  return isNode(value.expression) ? results(value.expression) : [value]
}

/** Whether an expression reads the ground from the page. */
function readsGround(value: unknown): boolean {
  const [node] = results(value)
  if (node?.type === 'MemberExpression') {
    return nameOf(node.property) === 'ground' && isNode(node.object) && nameOf(node.object.property) === 'dataset'
  }
  return node?.type === 'CallExpression' && textOf(nodes(node.arguments)[0]) === 'data-ground'
}

/** What the strings in a part of the code are: classes for certain, perhaps, or never. */
type Strings = 'classes' | 'unknown' | 'other'

const NO_CLASSES = /^(?:aria-.*|data-.*|id|key|name|href|src|alt|title|placeholder|label|htmlFor|value)$/
const CLASS_FUNCTIONS = new Set(['cn', 'clsx', 'cva', 'twMerge', 'twJoin', 'tv'])
/** A sentence: it starts with a capital letter, has small words that are no class, or ends like one. */
const SENTENCE = /^\s*[A-Z]|(?:^|\s)(?:an?|the|is|are|for|of|to|and|or|not|with|instead|use)(?=\s|$)|[\w)][.?](?:\s|$)/

async function inCode(code: string, file: string, report: Report): Promise<void> {
  const { parseAst } = await import('vite')
  const lang = file.endsWith('.tsx') ? 'tsx' : /\.[cm]?ts$/.test(file) ? 'ts' : 'jsx'
  const program = parseAst(code, { lang }) as unknown as Node

  // An app may have its own function with this name.
  const useGround = new Set(
    nodes(program.body)
      .filter(({ type, source }) => type === 'ImportDeclaration' && textOf(source)?.startsWith('minerva-ui-lib/'))
      .flatMap(({ specifiers }) => nodes(specifiers))
      .flatMap(({ imported, local }) => (nameOf(imported) === 'useGround' ? (nameOf(local) ?? []) : [])),
  )

  const grounds = (value: unknown, show: (name: string) => string): void => {
    for (const node of results(value)) {
      const name = textOf(node) ?? ''
      if (Object.hasOwn(GROUNDS, name)) report(node.start, show(name), GROUNDS[name] as Replacement)
    }
  }
  const attribute = (name: string): string => `data-ground="${name}"`

  const strings = (text: string, start: number, kind: Strings): void => {
    if (kind === 'other' || (kind === 'unknown' && SENTENCE.test(text))) return
    groundSelectors(text, start, report)
    classList(text, start, report)
  }

  /** Whether a value in a template always leaves a space, or nothing, beside the text next to it. */
  const apart = (value: unknown, side: RegExp): boolean => {
    const found = results(value)
    return found.length > 0 && found.every((node) => side.test(textOf(node) ?? 'x'))
  }
  const template = (node: Node, kind: Strings): void => {
    const values = nodes(node.expressions)
    for (const [index, part] of nodes(node.quasis).entries()) {
      // The parser counts the marks around a part in TypeScript, and leaves them out in JavaScript.
      const start = /[`}]/.test(code[part.start] ?? '') ? part.start : part.start - 1
      const end = code.startsWith('${', part.end) ? part.end + 2 : part.end
      let text = code.slice(start, end)
      // A mark that stays makes the word beside it unknown, as in `${size}font-medium`.
      if (index === 0 || apart(values[index - 1], /^$|\s$/)) text = ` ${text.slice(1)}`
      if (index === values.length) text = text.replace(/`$/, ' ')
      else if (apart(values[index], /^$|^\s/)) text = text.replace(/\$\{$/, '  ')
      strings(text, start, kind)
    }
  }

  const walk = (node: Node, outer: Strings): void => {
    let kind = outer
    const text = textOf(node)
    if (text !== undefined) {
      if (Object.hasOwn(IMPORTS, text)) report(node.start, text, IMPORTS[text] as Replacement)
      strings(code.slice(node.start + 1, node.end - 1), node.start + 1, kind)
    }
    if (node.type === 'TemplateLiteral') template(node, kind)
    if (node.type === 'JSXAttribute') {
      const name = nameOf(node.name) ?? ''
      kind = /class/i.test(name) ? 'classes' : NO_CLASSES.test(name) ? 'other' : 'unknown'
      if (name === 'data-ground') grounds(node.value, attribute)
    }
    if (node.type === 'Property' && textOf(node.key) === 'data-ground') grounds(node.value, attribute)
    if (node.type === 'AssignmentExpression' && readsGround(node.left)) grounds(node.right, attribute)
    if (node.type === 'BinaryExpression') {
      if (readsGround(node.left)) grounds(node.right, attribute)
      if (readsGround(node.right)) grounds(node.left, attribute)
    }
    if (node.type === 'CallExpression') {
      const called = nameOf(node.callee) ?? ''
      const [first, second] = nodes(node.arguments)
      if (useGround.has(called)) grounds(first, (name) => `useGround('${name}')`)
      if (textOf(first) === 'data-ground') grounds(second, attribute)
      if (CLASS_FUNCTIONS.has(called)) kind = 'classes'
    }
    for (const [field, value] of Object.entries(node)) {
      // `source` is the address of an import.
      for (const child of nodes(value)) walk(child, field === 'source' ? 'other' : kind)
    }
  }
  walk(program, 'unknown')
}

/** Classes an app gives a meaning of its own, in its theme or as a rule. */
function ownClasses(files: ReadonlyMap<string, string>): Set<string> {
  const css = [...files].flatMap(([file, text]) => (file.endsWith('.css') ? [withoutCssComments(text)] : [])).join('\n')
  return new Set(
    Object.entries(CLASSES).flatMap(([name, { token }]) =>
      new RegExp(`@theme\\b[^{]*\\{[^}]*--${token}\\s*:|@utility\\s+${name}\\s*\\{|(?:^|[{},;])\\s*\\.${name}\\s*[{,]`).test(css) ? [name] : [],
    ),
  )
}

/**
 * Finds names from before 1.0.0 in the files of an app.
 * @param files - the text of each file, by its path. HTML, CSS, JavaScript and TypeScript are read
 * @returns each name once for a line, and the files that are no valid code
 */
export async function findOldNames(files: ReadonlyMap<string, string>): Promise<{ found: OldName[]; unreadable: string[] }> {
  const own = ownClasses(files)
  const found: OldName[] = []
  const unreadable: string[] = []
  for (const [file, text] of files) {
    const places: { at: number; name: string; replacement: Replacement }[] = []
    const report: Report = (at, name, replacement) => {
      if (!own.has(name)) places.push({ at, name, replacement })
    }
    if (file.endsWith('.html')) inHtml(text, report)
    else if (file.endsWith('.css')) inCss(text, report)
    else await inCode(text, file, report).catch(() => unreadable.push(file))
    const seen = new Set<string>()
    for (const { at, name, replacement } of places.sort((a, b) => a.at - b.at)) {
      const line = text.slice(0, at).split('\n').length
      if (seen.has(`${line} ${name}`)) continue
      seen.add(`${line} ${name}`)
      found.push({ file, line, name, reason: replacement.reason, fix: replacement.fix })
    }
  }
  return { found, unreadable }
}
