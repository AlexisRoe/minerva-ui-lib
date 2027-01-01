#!/usr/bin/env node
/*
 * Writes packages/ui/manifest.json, the index of components, hooks and tokens for agents and tools (spec
 * 10.3). Nothing in it is written by hand: the words come from the component pages, the props from
 * the comments in the source, the grounds and addresses from the stories, the tokens from tokens.ts.
 * The same words make the header of each page of a component or of hooks (ADR 0062).
 *
 *   node scripts/generate-manifest.ts           write the files
 *   node scripts/generate-manifest.ts --check   fail if one is stale (CI)
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { API } from 'typescript/sync'
import { colors, fonts, radius, semantic, semanticKind, shadows, spacing, text, tracking, weights } from '../packages/ui/src/lib/tokens.ts'
import { BLOCK, HOOK_BLOCK, HOOK_PAGES, type Part, Source } from './generate-props.ts'
import { withoutHeader } from './lib/front-matter.ts'
import { withHeader } from './lib/knowledge.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const PAGES = `${root}packages/ui/docs/components/`
const TARGET = `${root}packages/ui/manifest.json`
const SITE = 'https://minerva-ui.mnrv.cc'

/** One component page. */
export interface ManifestComponent {
  name: string
  import: string
  purpose: string
  useWhen: string
  useInstead: string[]
  grounds: string[]
  parts: { name: string; renders?: string; purpose: string; props: { name: string; type: string; default?: string; required?: true; description: string }[] }[]
  dataAttributes: string[]
  docs: string
  storybook: string
}

/** One hook. */
export interface ManifestHook {
  name: string
  import: string
  purpose: string
  params: { name: string; type: string; default?: string; required?: true; description: string }[]
  returns?: { type: string; description: string }
  /** Other names of the same import path, such as `navigate` or the type of the options. */
  alsoExports: string[]
  docs: string
  storybook: string
}

/** One design token. Without a class, use the variable. */
export interface ManifestToken {
  name: string
  kind: string
  variable: string
  class?: string
  value: string | { light: string; dark: string }
  role: string
  /** Only for the library. It may change in any release (ADR 0057). */
  internal?: true
}

/** The text of one section of a page, without its heading. */
export function section(page: string, heading: string): string {
  const start = page.indexOf(`\n## ${heading}\n`)
  if (start === -1) throw new Error(`The page has no section "## ${heading}".`)
  const from = start + heading.length + 5
  const end = page.indexOf('\n## ', from)
  return page.slice(from, end === -1 ? undefined : end).trim()
}

const oneLine = (words: string): string => words.replace(/\s+/g, ' ').trim()
/** Decision numbers mean nothing outside this repository. */
const plain = (words: string): string => oneLine(words.replace(/ \((?:spec|ADRs?) [^)]*\)/g, ''))
/** Up to the first full stop that ends a sentence: not one in "example.com" or inside a quotation. */
export const firstSentence = (words: string): string => /^(?:"[^"]*"|[^"])*?[.?!](?=\s|$)/.exec(oneLine(words))?.[0] ?? oneLine(words)

const storybookAddress = (title: string): string => `${SITE}/?path=/docs/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}--docs`

const propOf = (prop: Part['props'][number]): ManifestHook['params'][number] => ({
  name: prop.name,
  type: prop.type,
  ...(prop.fallback === 'required' ? { required: true as const } : prop.fallback === '' ? {} : { default: prop.fallback.replace(/^`(.*)`$/, '$1') }),
  description: plain(prop.description),
})

function partOf({ name, renders, description, props }: Part): ManifestComponent['parts'][number] {
  return {
    name,
    ...(renders === '' ? {} : { renders: renders.replaceAll('`', '') }),
    purpose: plain(description),
    props: props.map(propOf),
  }
}

/** What a story file says about its component: where it is in Storybook, and on which grounds. */
export function readStory(source: string): { title: string; grounds: string[] } {
  const title = /\btitle: '([^']+)'/.exec(source)?.[1]
  if (!title) throw new Error('The story has no title.')
  const grounds = /\bgrounds: \[([^\]]*)\]/.exec(source)?.[1] ?? "'light', 'dark'"
  return { title, grounds: [...grounds.matchAll(/'(\w+)'/g)].map((match) => match[1] ?? '') }
}

function storyFor(file: string): { title: string; grounds: string[] } {
  const wanted = `docs/components/${file}?raw`
  for (const folder of ['components', 'minerva', 'security', 'foundations']) {
    const path = `${root}apps/docs/src/${folder}/`
    for (const name of readdirSync(path).filter((entry) => entry.endsWith('.mdx'))) {
      if (!readFileSync(path + name, 'utf8').includes(wanted)) continue
      return readStory(readFileSync(path + name.replace('.mdx', '.stories.tsx'), 'utf8'))
    }
  }
  throw new Error(`No Storybook page shows ${file}.`)
}

const titleOf = (page: string, file: string): string => /^# (.+)$/m.exec(withoutHeader(page))?.[1] ?? file

/** What a page of a component is for, in one sentence. The manifest and the header of the page say the same. */
const purposeOf = (page: string): string => firstSentence(section(page, 'What is it for?').split('\n\n')[0] ?? '')

/** The page of a component with the header that belongs to it. */
export const withComponentHeader = (page: string, file: string): string =>
  withHeader(page, { type: 'Component', title: titleOf(page, file), description: purposeOf(page) })

/** The page of a group of hooks with its header. Its first paragraph says what the hooks are for. */
export const withHookHeader = (page: string, file: string): string =>
  withHeader(page, { type: 'Hook', title: titleOf(page, file), description: firstSentence(withoutHeader(page).split('\n\n')[1] ?? '') })

/** Every page of a component or of hooks, as it is and as it should be. */
function pages(): { path: string; before: string; after: string }[] {
  return [PAGES, HOOK_PAGES].flatMap((folder) =>
    readdirSync(folder)
      .filter((file) => file.endsWith('.md'))
      .map((file) => {
        const before = readFileSync(folder + file, 'utf8')
        return { path: folder + file, before, after: (folder === PAGES ? withComponentHeader : withHookHeader)(before, file) }
      }),
  )
}

function component(file: string, source: Source): ManifestComponent {
  const page = readFileSync(PAGES + file, 'utf8')
  const purpose = section(page, 'What is it for?')
  const [paragraph = ''] = purpose.split('\n\n')
  const parts = [...page.matchAll(BLOCK)].flatMap(([, module = '', names = '']) => source.parts(module, names.trim() === '' ? [] : names.trim().split(' ')))
  const specifier = /from '(minerva-ui-lib\/[^']+)'/.exec(section(page, 'How do I import it?'))?.[1]
  if (!specifier) throw new Error(`${file} imports nothing from minerva-ui-lib.`)
  const { title, grounds } = storyFor(file)
  const attributes = section(page, 'Parts, props and states').match(/\bdata-[a-z]+(?:-[a-z]+)*/g) ?? []
  return {
    name: titleOf(page, file),
    import: specifier,
    purpose: purposeOf(page),
    useWhen: oneLine(paragraph),
    useInstead: section(page, 'When should I use something else?')
      .split(/\n(?=- )/)
      .map((line) => oneLine(line.replace(/^- /, ''))),
    grounds,
    parts: parts.map(partOf),
    dataAttributes: [...new Set(attributes)].filter((name) => name !== 'data-slot').sort(),
    docs: `docs/components/${file}`,
    storybook: storybookAddress(title),
  }
}

/** Every hook, in the order of the alphabet. Each one stands on exactly one page. */
function hooks(source: Source): ManifestHook[] {
  const found = readdirSync(HOOK_PAGES)
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const page = readFileSync(HOOK_PAGES + file, 'utf8')
      const title = `Hooks/${titleOf(page, file)}`
      return [...page.matchAll(HOOK_BLOCK)].map(([, name = '']): ManifestHook & { file: string } => {
        const { functions, shapes, aliases } = source.hook(name)
        const [hook, ...others] = functions
        if (!hook) throw new Error(`hooks/${name} exports no hook.`)
        return {
          file: `${name}.ts`,
          name: hook.name,
          import: `minerva-ui-lib/hooks/${name}`,
          purpose: plain(hook.description),
          params: hook.params.map(propOf),
          ...(hook.returns ? { returns: { type: hook.returns.type, description: plain(hook.returns.description) } } : {}),
          alsoExports: [...others, ...shapes, ...aliases].map((entry) => entry.name),
          docs: `docs/hooks/${file}`,
          storybook: storybookAddress(title),
        }
      })
    })
    .sort((a, b) => (a.file < b.file ? -1 : 1))
  const files = readdirSync(`${root}packages/ui/src/hooks/`).filter((file) => !file.includes('.test.'))
  for (const file of files) {
    const count = found.filter((hook) => hook.file === file).length
    if (count !== 1) throw new Error(`src/hooks/${file} stands on ${count} pages in docs/hooks/. It needs exactly one.`)
  }
  return found.map(({ file: _file, ...hook }) => hook)
}

/** Every token, with the class to use. Semantic tokens come first: components and apps use those. */
export function tokens(): ManifestToken[] {
  const scalar = (
    kind: string,
    list: readonly { name: string; value: string; role: string }[],
    prefix: string,
    className?: (name: string) => string,
  ): ManifestToken[] =>
    list.map(({ name, value, role }) => ({
      name,
      kind,
      variable: `--${prefix}${name}`,
      ...(className ? { class: className(name) } : {}),
      value,
      role: plain(role),
    }))
  const usable = semantic.map((token): ManifestToken => {
    const kind = semanticKind(token)
    const names = {
      color: `bg-${token.name}, text-${token.name}, border-${token.name}`,
      shadow: `shadow-${token.name}`,
    }
    return {
      name: token.name,
      kind: `semantic ${kind}`,
      variable: `--${token.name}`,
      class: names[kind],
      value: { light: token.light, dark: token.dark },
      role: plain(token.role),
      ...(token.internal ? { internal: true as const } : {}),
    }
  })
  return [
    ...usable,
    ...text.map((style) => ({
      name: style.name,
      kind: 'text',
      variable: `--text-${style.name}`,
      class: `text-${style.name}`,
      value: `${style.size}px / ${style.lineHeight}px, weight ${style.weight}, ${style.font}`,
      role: style.label,
    })),
    ...fonts.map(({ name, family, role }) => ({ name, kind: 'font', variable: `--font-${name}`, class: `font-${name}`, value: family, role: plain(role) })),
    ...scalar('font weight', weights, 'font-weight-', (name) => `font-${name}`),
    ...scalar('radius', radius, 'radius-', (name) => `rounded-${name}`),
    ...scalar('shadow', shadows, 'shadow-', (name) => `shadow-${name}`),
    ...scalar('letter spacing', tracking, 'tracking-', (name) => `tracking-${name}`),
    ...scalar('spacing', spacing, ''),
    ...scalar('palette colour', colors, 'color-').map((token) => ({ ...token, internal: true as const })),
  ]
}

function main(): void {
  const api = new API()
  try {
    const source = new Source(api)
    const manifest = {
      '//': 'Generated by scripts/generate-manifest.ts. Paths start at the folder of this package.',
      components: readdirSync(PAGES)
        .filter((file) => file.endsWith('.md'))
        .sort()
        .map((file) => component(file, source)),
      hooks: hooks(source),
      tokens: tokens(),
    }
    const wanted = `${JSON.stringify(manifest, null, 2)}\n`
    const stale = pages().filter(({ before, after }) => before !== after)
    if (!process.argv.includes('--check')) {
      writeFileSync(TARGET, wanted)
      for (const { path, after } of stale) writeFileSync(path, after)
      console.log(
        `Wrote manifest.json: ${manifest.components.length} components, ${manifest.hooks.length} hooks, ${manifest.tokens.length} tokens, ${Math.round(wanted.length / 1024)} KB. Wrote the header of ${stale.length} pages.`,
      )
    } else {
      const problems = stale.map(({ path }) => path.slice(root.length))
      if (readFileSync(TARGET, 'utf8') !== wanted) problems.unshift('packages/ui/manifest.json')
      if (problems.length === 0) console.log('The manifest and the headers of its pages are up to date.')
      else {
        console.error(`${problems.map((path) => `${path} is stale.`).join('\n')}\nRun: pnpm generate`)
        process.exitCode = 1
      }
    }
  } finally {
    api.close()
  }
}

if (import.meta.main) main()
