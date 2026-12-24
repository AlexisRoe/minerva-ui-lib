#!/usr/bin/env node
/*
 * Type-checks every TypeScript example in the docs that ship with the package (spec section 10), and
 * that every file and link they name exists. Whole modules must also be formatted as in an app.
 *
 * Examples are short, so they leave things out. What an example uses without importing it is found in
 * this order: the imports of its page, a name the library exports, React. Any other name in lower
 * case, such as `release`, stands for the reader's own code and takes any type. An unknown name with
 * a capital letter is an error, because it is most likely a component that does not exist: declare
 * it in the example, or import it from the reader's own file.
 *
 *   node scripts/check-examples.ts
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { API } from 'typescript/sync'
import { Source } from './generate-props.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const ui = `${root}packages/ui/`
const work = `${ui}.examples/`

/** Names every React developer knows, so examples may leave out their import. */
const COMMON: Readonly<Record<string, string>> = {
  useEffect: 'react',
  useRef: 'react',
  useState: 'react',
  ReactElement: 'react',
  ReactNode: 'react',
  FormEvent: 'react',
  useTranslation: 'react-i18next',
  useQuery: '@tanstack/react-query',
}

/** Components that share their name with a class of the browser. */
const BROWSER: Readonly<Record<string, true>> = { Text: true, Selection: true, Range: true, Option: true }

/** One code block, and where it starts. */
export interface Example {
  readonly page: string
  readonly line: number
  readonly code: string
}

/** The TypeScript blocks of a page. */
export function examplesOf(page: string, markdown: string): Example[] {
  return [...markdown.matchAll(/^```tsx?\n([\s\S]*?)^```$/gm)].map((match) => ({
    page,
    line: markdown.slice(0, match.index).split('\n').length + 1,
    code: match[1] ?? '',
  }))
}

const STATEMENT = /^(?:const|let|function|import|export|type|interface|await|if|\w+\()/m

/** An example as a module, with every line where it was. Elements side by side get a parent. */
export function asModule(code: string): string {
  const start = /^\s*</.test(code) ? 0 : code.search(/(?<=\n)\n</)
  if (start !== -1 && !STATEMENT.test(code.slice(start))) return `;${code.slice(0, start)};<>\n${code.slice(start)}</>\nexport {}\n`
  // After a statement without a semicolon, "<" would mean "less than".
  return `;\n${code.replace(/\n\n(?=<)/g, '\n;\n')}\nexport {}\n`
}

/** Files and links a page names that do not exist. Paths in code start at the package or its docs. */
export function brokenLinks(path: string, markdown: string): string[] {
  const outside = markdown.replace(/^```[\s\S]*?^```$/gm, '')
  const links = [...outside.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map((match) => match[1] ?? '').filter((link) => !/^[a-z]+:/i.test(link))
  const missing = links.filter((link) => !existsSync(join(dirname(path), link)))
  const named = [...markdown.matchAll(/(?<![\w/.-])(?:node_modules\/minerva-ui-lib\/)?(docs\/[\w/-]+\.md|manifest\.json)/g)].map((match) => match[1] ?? '')
  return [...missing, ...named.filter((name) => !existsSync(ui + name))]
}

const files = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(folder, entry.name)) : [join(folder, entry.name)]))

/** Every public name, and where to import it from. */
function publicNames(): Map<string, string> {
  const names = new Map<string, string>()
  const { exports } = JSON.parse(readFileSync(`${ui}package.json`, 'utf8')) as { exports: Record<string, unknown> }
  const api = new API()
  try {
    const source = new Source(api)
    for (const path of Object.keys(exports)) {
      if (/\.(css|json)$|^\.\/(biome|vitest)$/.test(path)) continue
      for (const name of source.exportsOf(path.slice(2))) if (!names.has(name)) names.set(name, `minerva-ui-lib${path.slice(1)}`)
    }
  } finally {
    api.close()
  }
  return names
}

interface Problem {
  readonly file: string
  readonly line: number
  readonly code: string
  readonly message: string
}

function compile(): Problem[] {
  try {
    execFileSync('pnpm', ['exec', 'tsc', '--noEmit', '--pretty', 'false', '-p', `${work}tsconfig.json`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 })
    return []
  } catch (error) {
    const { stdout } = error as { stdout: string }
    const found = [...stdout.matchAll(/^(.+?)\((\d+),\d+\): error (TS\d+): (.*)$/gm)]
    if (found.length === 0) throw new Error(`The compiler failed:\n${stdout}`)
    return found.map(([, file = '', line = '', code = '', message = '']) => ({ file: file.split('/').at(-1) ?? '', line: Number(line), code, message }))
  }
}

/**
 * Examples that an app's own lint would refuse, because `biome ci` also checks the format. Elements
 * without code around them are left out: how they are laid out depends on where they go.
 */
function unformatted(examples: readonly Example[]): string[] {
  const folder = mkdtempSync(join(tmpdir(), 'minerva-examples-'))
  try {
    writeFileSync(join(folder, 'biome.json'), JSON.stringify({ ...JSON.parse(readFileSync(`${ui}configs/biome-preset.json`, 'utf8')), root: true }))
    const checked = examples.filter(({ code }) => !/(?:^|\n\n)\s*</.test(code))
    checked.forEach(({ code }, index) => {
      writeFileSync(join(folder, `${index}.tsx`), code)
    })
    execFileSync(`${root}node_modules/.bin/biome`, ['format', '--write', '.'], { cwd: folder, stdio: 'ignore' })
    return checked
      .filter(({ code }, index) => readFileSync(join(folder, `${index}.tsx`), 'utf8') !== code)
      .map(({ page, line }) => `${page}:${line}: The example is not formatted, so it fails the lint of an app that copies it.`)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

function main(): void {
  const pages = [...files(`${ui}docs`), ...(existsSync(`${ui}skills`) ? files(`${ui}skills`) : []), `${ui}README.md`].filter((file) => file.endsWith('.md'))
  const problems: string[] = []
  const examples: Example[] = []
  for (const page of pages) {
    const markdown = readFileSync(page, 'utf8')
    examples.push(...examplesOf(relative(root, page), markdown))
    problems.push(...brokenLinks(page, markdown).map((link) => `${relative(root, page)}: ${link} does not exist.`))
  }
  // The messages of the library name pages too.
  for (const file of [...files(`${ui}src`), ...files(`${ui}configs`)]) {
    const named = readFileSync(file, 'utf8').matchAll(/(?<![\w/])docs\/(?:guides|components)\/[\w-]+\.md|(?<![\w/])docs\/\w+\.md/g)
    for (const [name] of named) if (!existsSync(ui + name) && !existsSync(root + name)) problems.push(`${relative(root, file)}: ${name} does not exist.`)
  }

  problems.push(...unformatted(examples))

  rmSync(work, { recursive: true, force: true })
  mkdirSync(work)
  const name = (index: number): string => `example-${index}.tsx`
  try {
    writeFileSync(
      `${work}tsconfig.json`,
      JSON.stringify({
        extends: '../tsconfig.json',
        // An example may leave out the types a reader's own code would give.
        compilerOptions: {
          noImplicitAny: false,
          isolatedDeclarations: false,
          declaration: false,
          allowArbitraryExtensions: true,
          types: ['node', 'vite/client'],
          paths: { 'minerva-ui-lib/*': ['../src/*.tsx', '../src/*.ts', '../src/*/index.tsx', '../src/*/index.ts'] },
        },
        files: examples.map((_, index) => name(index)),
      }),
    )
    const imports = examples.map(() => '')
    const write = (): void =>
      examples.forEach(({ code }, index) => {
        writeFileSync(work + name(index), `${imports[index]}${asModule(code)}`)
      })
    write()

    const known = publicNames()
    const missing = examples.map(() => new Set<string>())
    for (const { file, code, message } of compile()) {
      const word = /^(?:Cannot find name|No value exists in scope for the shorthand property) '(\w+)'/.exec(message)?.[1]
      if (word && /^TS(2304|2552|18004|2582|2503)$/.test(code)) missing[Number(/\d+/.exec(file)?.[0])]?.add(word)
    }
    examples.forEach(({ page, code }, index) => {
      // `Text` is also a class of the browser, so the compiler does not miss our import.
      const used = [...known.keys()].filter(
        (word) => /^[A-Z]/.test(word) && word in BROWSER && new RegExp(`<${word}\\b`).test(code) && !code.includes('import {'),
      )
      for (const word of used) missing[index]?.add(word)
      const lines = [...(missing[index] ?? [])].flatMap((word) => {
        const own = examples
          .filter((other) => other.page === page)
          .find(({ code }) => new RegExp(`import (?:type )?\\{[^}]*\\b${word}\\b[^}]*\\} from`).test(code))
        const from = own && new RegExp(`import (?:type )?\\{[^}]*\\b${word}\\b[^}]*\\} from '([^']+)'`).exec(own.code)?.[1]
        if (from) return [`import { ${word} } from '${from}'`]
        if (known.has(word)) return [`import { ${word} } from '${known.get(word)}'`]
        if (COMMON[word]) return [`import { ${word} } from '${COMMON[word]}'`]
        return /^[a-z]/.test(word) ? [`declare const ${word}: any`] : []
      })
      // On one line, so that the numbers of the lines stay right.
      imports[index] = lines.join(';')
    })
    write()
    for (const { file, line, code, message } of compile()) {
      const example = examples[Number(/\d+/.exec(file)?.[0])]
      // Files of the reader, such as './app.tsx'.
      if (code === 'TS2307' && /module '\.{1,2}\//.test(message)) continue
      problems.push(example ? `${example.page}:${example.line + line - 2}: ${message} (${code})` : `${file}: ${message}`)
    }
  } finally {
    rmSync(work, { recursive: true, force: true })
  }

  if (problems.length > 0) {
    console.error(`${problems.join('\n')}\n\n${problems.length} problems in the docs.`)
    process.exit(1)
  }
  console.log(`${examples.length} examples type-check, and every page they name exists.`)
}

if (import.meta.main) main()
