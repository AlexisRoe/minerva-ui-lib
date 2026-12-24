/**
 * Writes the props tables of the component pages from the TypeScript source, so they cannot go
 * stale. A page marks the place and names the module:
 *
 *     <!-- props: components/button -->
 *     <!-- /props -->
 *
 * Without names it lists every component of the module. Names pick components, or types such as the
 * items of a list: `<!-- props: minerva/time-slots TimeSlots TimeSlot -->`.
 *
 * Only what the library declares itself is listed, not the hundreds of props from HTML and Base UI.
 *
 *     node scripts/generate-props.ts [--check] [page ...]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Node, TypeNode } from 'typescript/ast'
import * as is from 'typescript/ast/is'
import { API, type Checker, SignatureKind, type Symbol as TsSymbol, type Type, TypeFormatFlags } from 'typescript/sync'

const PACKAGE = fileURLToPath(new URL('../packages/ui/', import.meta.url))
const PAGES = `${PACKAGE}docs/components/`

/** The place of a props table in a page: the module, then the names if only some are listed. */
export const BLOCK: RegExp = /<!-- props: ([\w/-]+)((?: \w+)*) -->\n[\s\S]*?<!-- \/props -->/g

export interface Prop {
  readonly name: string
  readonly type: string
  /** The default as code, `required`, or empty. */
  readonly fallback: string
  readonly description: string
}

export interface Part {
  readonly name: string
  readonly description: string
  /** The element it renders, from the `@renders` tag. */
  readonly renders: string
  readonly props: readonly Prop[]
}

/** One line of text that fits in a table cell. */
export function cell(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(?<!\\)\|/g, '\\|')
}

function table(head: readonly string[], rows: readonly (readonly string[])[]): string {
  const line = (cells: readonly string[]): string => `| ${cells.map(cell).join(' | ')} |`.replace(/ {2,}\|/g, ' |')
  return [line(head), `| ${head.map(() => '---').join(' | ')} |`, ...rows.map(line)].join('\n')
}

/** The Markdown for one block. A column that would be empty is left out. */
export function propsMarkdown(parts: readonly Part[]): string {
  const blocks: string[] = []
  const single = parts.length === 1
  if (!single || parts[0]?.props.length === 0) {
    const renders = parts.some((part) => part.renders !== '')
    blocks.push(
      table(
        renders ? ['Part', 'Renders', 'What it is for'] : ['Part', 'What it is for'],
        parts.map((part) => [`\`${part.name}\``, ...(renders ? [part.renders] : []), part.description]),
      ),
    )
  }
  for (const part of parts) {
    if (part.props.length === 0) continue
    const fallback = part.props.some((prop) => prop.fallback !== '')
    if (!single) blocks.push(`Props of \`${part.name}\`:`)
    blocks.push(
      table(
        fallback ? ['Prop', 'Type', 'Default', 'What it does'] : ['Prop', 'Type', 'What it does'],
        part.props.map((prop) => [
          `\`${prop.name}\``,
          /^(element|string) or function/.test(prop.type) ? prop.type : `\`${prop.type}\``,
          ...(fallback ? [prop.fallback] : []),
          prop.description,
        ]),
      ),
    )
  }
  return blocks.join('\n\n')
}

/** What a comment block says: its text, and its tags by name. */
export function readComment(comment: string): { text: string; tags: ReadonlyMap<string, string> } {
  // The compiler hands over a normal comment above it too. Only the last block is the JSDoc.
  const start = comment.lastIndexOf('/**')
  const lines = (start === -1 ? '' : comment.slice(start + 3))
    .replace(/\*\/$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, '').trim())
  const tags = new Map<string, string>()
  const text: string[] = []
  let tag: string | undefined
  for (const line of lines) {
    const opened = /^@(\w+)\s*(.*)$/.exec(line)
    if (opened?.[1]) {
      tag = opened[1]
      tags.set(tag, opened[2] ?? '')
    } else if (tag === undefined) text.push(line)
    else tags.set(tag, `${tags.get(tag)} ${line}`.trim())
  }
  return { text: text.join(' ').trim(), tags }
}

/** Reads parts and props from the package with the TypeScript compiler. */
export class Source {
  private readonly checker: Checker
  readonly problems: string[] = []

  constructor(api: API) {
    const config = `${PACKAGE}tsconfig.json`
    const project = api.createSnapshot({ openProjects: [config] }).getProjects()[0]
    if (!project) throw new Error(`${config} did not open.`)
    this.checker = project.checker
  }

  /** Every name a module exports, types included. `security` is a folder with an index. */
  exportsOf(module: string): string[] {
    const path = ['.tsx', '.ts', '/index.tsx', '/index.ts'].map((ending) => `${PACKAGE}src/${module}${ending}`).find(existsSync)
    const symbol = path && this.checker.getSymbolOfSourceFile(path)
    return symbol ? this.checker.getExportsOfModule(symbol).map((entry) => entry.name) : []
  }

  parts(module: string, names: readonly string[]): Part[] {
    const path = [`${PACKAGE}src/${module}.tsx`, `${PACKAGE}src/${module}/index.tsx`].find(existsSync)
    const symbol = path && this.checker.getSymbolOfSourceFile(path)
    if (!symbol) throw new Error(`There is no module "${module}" in packages/ui/src.`)
    const exports = this.checker.getExportsOfModule(symbol)
    if (names.length === 0) return exports.flatMap((entry) => this.component(entry) ?? [])
    return names.map((name) => {
      const entry = exports.find((candidate) => candidate.name === name)
      const part = entry && (this.component(entry) ?? this.shape(entry))
      if (!part) throw new Error(`"${module}" exports no component or type "${name}".`)
      return part
    })
  }

  private component(symbol: TsSymbol): Part | undefined {
    if (!/^[A-Z]/.test(symbol.name)) return
    const node = this.declaration(symbol)
    if (!node || !(is.isFunctionDeclaration(node) || is.isVariableDeclaration(node))) return
    const signature = this.checker.getSignaturesOfType(this.checker.getTypeOfSymbol(symbol), SignatureKind.Call)[0]
    if (!signature) return
    const parameter = signature.getParameters()[0]
    const defaults = is.isFunctionDeclaration(node) ? this.defaults(node) : new Map<string, string>()
    return this.part(symbol, is.isVariableDeclaration(node) ? node.parent.parent : node, parameter && this.checker.getTypeOfSymbol(parameter), defaults)
  }

  /** An exported interface or object type. */
  private shape(symbol: TsSymbol): Part | undefined {
    const node = this.declaration(symbol)
    if (!node || !(is.isInterfaceDeclaration(node) || is.isTypeAliasDeclaration(node))) return
    return this.part(symbol, node, this.checker.getDeclaredTypeOfSymbol(symbol), new Map())
  }

  private part(symbol: TsSymbol, node: Node, type: Type | undefined, defaults: ReadonlyMap<string, string>): Part {
    const { text, tags } = this.comment(node)
    if (text === '') this.problems.push(`${symbol.name} has no description. Add a JSDoc comment.`)
    const found = type ? this.checker.getPropertiesOfType(type).flatMap((prop) => this.prop(symbol.name, prop, defaults) ?? []) : []
    // In the order they are written, so the author decides what comes first.
    const props = found.sort((a, b) => a.position - b.position).map(({ position: _position, ...prop }) => prop)
    return { name: symbol.name, description: text, renders: tags.get('renders') ?? '', props }
  }

  private prop(owner: string, symbol: TsSymbol, defaults: ReadonlyMap<string, string>): (Prop & { readonly position: number }) | undefined {
    // A prop that narrows one from HTML or Base UI has several declarations. Ours carries the text.
    // A name for our own styles and tests, not something people set.
    if (symbol.name === 'data-slot') return
    const nodes = this.declarations(symbol).filter((node) => is.isPropertySignatureDeclaration(node))
    const node = nodes.find((candidate) => this.comment(candidate).text !== '') ?? nodes[0]
    if (!node) return
    const { text, tags } = this.comment(node)
    const where = `${owner}.${symbol.name}`
    if (text === '') this.problems.push(`${where} has no description. Add a JSDoc comment.`)
    const inCode = defaults.get(symbol.name)
    const documented = tags.get('default')
    if (inCode !== undefined && documented !== undefined && inCode !== documented) {
      this.problems.push(`${where} says @default ${documented}, but the code uses ${inCode}.`)
    }
    const fallback = documented ?? inCode
    return {
      name: symbol.name,
      type: this.typeText(node),
      fallback: fallback !== undefined ? this.code(fallback) : nodes.some((candidate) => candidate.postfixToken) ? '' : 'required',
      description: text,
      position: node.pos,
    }
  }

  private code(value: string): string {
    return value.includes('`') || /\s/.test(value) ? value : `\`${value}\``
  }

  /** As written in the source, without `undefined`. A named choice such as `ButtonVariant` is spelled out. */
  private typeText(node: Node & { readonly type?: Node | undefined }): string {
    if (!node.type) return ''
    const members = is.isUnionTypeNode(node.type) ? node.type.types : [node.type]
    const texts = members.flatMap((member) => {
      const text = member.getText().replace(/\s+/g, ' ')
      if (text === 'undefined') return []
      if (is.isIndexedAccessTypeNode(member)) return [this.borrowed(member, text)]
      const choices = is.isTypeReferenceNode(member) ? this.choices(member) : undefined
      return choices ?? [text]
    })
    // `((open: boolean) => void) | undefined` needs its brackets only beside `undefined`.
    if (texts.length === 1 && members.some((member) => is.isParenthesizedTypeNode(member))) return (texts[0] ?? '').replace(/^\(([\s\S]*)\)$/, '$1')
    return texts.join(' | ')
  }

  /** `ComponentProps<typeof Base.Root>['open']` means nothing to a reader, so it is resolved. */
  private borrowed(node: TypeNode, text: string): string {
    // Written out, these two are a page long and say no more.
    if (text.endsWith("['render']")) return 'element or function'
    if (text.endsWith("['className']")) return 'string or function of state'
    const type = this.checker.getNonNullableType(this.checker.getTypeFromTypeNode(node))
    const written = this.checker.typeToString(type, node, TypeFormatFlags.NoTruncation | TypeFormatFlags.UseSingleQuotesForStringLiteralType)
    // `DialogPrimitive` is a name only this package's source uses.
    // The same goes for `import('…/useAnchorPositioning').OffsetFunction`.
    return written.replace(/import\('[^']+'\)\./g, '').replace(/\b\w+Primitive\.(?:\w+\.)*/g, '')
  }

  private choices(node: Node): string[] | undefined {
    const symbol = is.isTypeReferenceNode(node) ? this.checker.getSymbolAtLocation(node.typeName) : undefined
    const target = symbol && this.declaration(symbol)
    if (!target || !is.isTypeAliasDeclaration(target) || !is.isUnionTypeNode(target.type)) return
    const literals = target.type.types.filter((member) => is.isLiteralTypeNode(member)).map((member) => member.getText())
    return literals.length === target.type.types.length ? literals : undefined
  }

  private declaration(symbol: TsSymbol): Node | undefined {
    return this.declarations(symbol)[0]
  }

  /** The declarations inside the package's own source. */
  private declarations(symbol: TsSymbol): Node[] {
    return symbol.declarations.flatMap((handle) => {
      if (!handle.path.toLowerCase().includes('/packages/ui/src/')) return []
      const node = handle.resolve()
      if (!node) return []
      // An import, or `export { Icon } from './icon.tsx'`, points at the real one.
      if (is.isExportSpecifier(node) || is.isImportSpecifier(node)) return this.declarations(this.checker.getAliasedSymbol(symbol))
      return [node]
    })
  }

  private comment(node: Node): ReturnType<typeof readComment> {
    const last = (node as { jsDoc?: readonly Node[] }).jsDoc?.at(-1)
    return readComment(last ? last.getText() : '')
  }

  /** Defaults from the destructured parameter: `{ variant = 'primary' }`. */
  private defaults(node: Node): Map<string, string> {
    const found = new Map<string, string>()
    if (!is.isFunctionDeclaration(node)) return found
    const name = node.parameters[0]?.name
    if (!name || !is.isObjectBindingPattern(name)) return found
    for (const element of name.elements) {
      if (!is.isBindingElement(element) || !element.initializer || !element.name) continue
      const value = element.initializer.getText()
      if (/^('[^']*'|-?[\d.]+|true|false|null)$/.test(value)) found.set((element.propertyName ?? element.name).getText(), value)
    }
    return found
  }
}

/** Replaces the blocks of one page. */
export function fillPage(page: string, parts: (module: string, names: readonly string[]) => readonly Part[]): string {
  return page.replace(BLOCK, (_block, module: string, names: string) => {
    const list = names.trim() === '' ? [] : names.trim().split(' ')
    return `<!-- props: ${module}${names} -->\n\n${propsMarkdown(parts(module, list))}\n\n<!-- /props -->`
  })
}

function main(): void {
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const wanted = args.filter((arg) => !arg.startsWith('--'))
  const pages = readdirSync(PAGES).filter((file) => file.endsWith('.md') && (wanted.length === 0 || wanted.includes(file.replace('.md', ''))))
  const api = new API()
  const problems: string[] = []
  let stale = 0
  try {
    const source = new Source(api)
    for (const file of pages) {
      const before = readFileSync(PAGES + file, 'utf8')
      if (before.search(BLOCK) === -1) problems.push(`${file}: no props block. Add <!-- props: components/${file.replace('.md', '')} --> and <!-- /props -->.`)
      const after = fillPage(before, (module, names) => source.parts(module, names))
      problems.push(...source.problems.splice(0).map((problem) => `${file}: ${problem}`))
      if (after === before) continue
      stale += 1
      if (check) problems.push(`${file}: the props table is stale. Run: pnpm generate`)
      else writeFileSync(PAGES + file, after)
    }
  } finally {
    api.close()
  }
  if (problems.length > 0) {
    console.error(problems.join('\n'))
    process.exit(1)
  }
  console.log(check ? 'The props tables are up to date.' : `Wrote ${stale} of ${pages.length} component pages.`)
}

if (import.meta.main) main()
