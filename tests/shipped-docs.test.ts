import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GUIDES, withStorybookLinks } from '../apps/docs/.storybook/doc-links.ts'
import { forbidden } from '../scripts/evals.ts'

const docs = new URL('../packages/ui/docs/', import.meta.url)
const read = (path: string): string => readFileSync(new URL(path, docs), 'utf8')
const lines = (text: string): number => text.trimEnd().split('\n').length

describe('what agents read', () => {
  it('stays short', () => {
    expect(lines(read('agents.md'))).toBeLessThanOrEqual(40)
    expect(lines(read('../skills/minerva-ui-lib/SKILL.md'))).toBeLessThan(200)
  })

  it('has every page in the overview', () => {
    const index = read('index.md')
    const guides = readdirSync(new URL('guides/', docs)).map((name) => `guides/${name}`)
    expect([...guides, 'agents.md', 'adapting.md'].filter((path) => !index.includes(`(${path})`))).toEqual([])
  })
})

describe('the guides in Storybook', () => {
  it('has every guide', () => {
    const guides = readdirSync(new URL('guides/', docs)).map((name) => name.replace('.md', ''))
    expect(guides.filter((name) => !GUIDES[name])).toEqual([])
  })

  it('opens links between guides in Storybook, and leaves others alone', () => {
    expect(withStorybookLinks('[a](../adapting.md#never) [b](https://example.com/a.md)')).toBe(
      '[a](?path=/docs/guides-adapting-components--docs) [b](https://example.com/a.md)',
    )
    expect(() => withStorybookLinks('[a](nothing.md)')).toThrow('no page for the link "nothing.md"')
  })
})

describe('the pages of hooks', () => {
  const pages = readdirSync(new URL('hooks/', docs)).map((name) => name.replace('.md', ''))
  const names = readdirSync(new URL('../src/hooks/', docs)).map((name) => name.replace('.ts', ''))
  const stories = new URL('../apps/docs/src/hooks/', import.meta.url)

  it('stand in the overview and in Storybook', () => {
    const index = read('index.md')
    const shown = readdirSync(stories)
      .filter((name) => name.endsWith('.mdx'))
      .map((name) => readFileSync(new URL(name, stories), 'utf8'))
    expect(pages.filter((name) => !index.includes(`(hooks/${name}.md)`))).toEqual([])
    expect(pages.filter((name) => !GUIDES[name]?.startsWith('Hooks/'))).toEqual([])
    expect(pages.filter((name) => !shown.some((page) => page.includes(`docs/hooks/${name}.md?raw`)))).toEqual([])
  })

  it('have a demo for every hook', () => {
    const code = readdirSync(stories)
      .filter((name) => name.endsWith('.stories.tsx'))
      .map((name) => readFileSync(new URL(name, stories), 'utf8'))
      .join('\n')
    const exported = (name: string): string => name.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase())
    expect(names).toHaveLength(30)
    expect(names.filter((name) => !code.includes(`export const ${exported(name)} = `))).toEqual([])
  })

  it('name the source of the hooks, whose licence ships with the package', () => {
    const adapted = names.filter((name) => readFileSync(new URL(`../src/hooks/${name}.ts`, docs), 'utf8').includes('uidotdev/usehooks'))
    const withAdapted = pages.filter((name) => adapted.some((hook) => read(`hooks/${name}.md`).includes(`<!-- hook: ${hook} -->`)))
    expect(withAdapted).toEqual(['browser', 'page-and-elements', 'state', 'time'])
    expect(withAdapted.filter((name) => !read(`hooks/${name}.md`).includes('(https://github.com/uidotdev/usehooks)'))).toEqual([])
    expect(adapted).toHaveLength(22)
    expect(readFileSync(new URL('../THIRD-PARTY-NOTICES.md', import.meta.url), 'utf8')).toContain('Copyright (c) 2023 ui.dev')
  })
})

describe('grading an agent', () => {
  it.each([
    ['<p className="text-[#c00]">', 'an arbitrary value instead of a token'],
    ["const red = '#cc0000'", 'a hex colour'],
    ['element.innerHTML = subject', 'raw HTML'],
    ['<Button className="focus-visible:ring-4" />', 'a changed focus style'],
    ['// biome-ignore lint: no', 'a check that is switched off'],
  ])('refuses %s', (code, reason) => {
    expect(forbidden(code)).toContain(reason)
  })

  it('accepts tokens and layout', () => {
    expect(forbidden('<a href="#main" className="mt-6 bg-card text-muted-foreground w-[20rem]">Case #12</a>')).toEqual([])
  })
})
