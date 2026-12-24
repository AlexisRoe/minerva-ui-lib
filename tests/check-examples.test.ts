import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { asModule, brokenLinks, examplesOf } from '../scripts/check-examples.ts'

describe('examplesOf', () => {
  it('finds TypeScript blocks with their line, and no others', () => {
    const page = 'Text\n\n```bash\npnpm dev\n```\n\n```tsx\n<Text />\n```\n\n```ts\nconst a = 1\n```\n'
    expect(examplesOf('a.md', page)).toEqual([
      { page: 'a.md', line: 8, code: '<Text />\n' },
      { page: 'a.md', line: 12, code: 'const a = 1\n' },
    ])
  })
})

describe('asModule', () => {
  it('gives elements side by side a parent', () => {
    expect(asModule('<A />\n<B />\n')).toContain('<>\n<A />\n<B />\n</>')
    expect(asModule("import { A } from 'a'\n\n<A />\n<A />\n")).toContain('<>\n\n<A />\n<A />\n</>')
  })

  it('keeps an element after a statement apart from it', () => {
    expect(asModule('const a = b\n\n<A />\n\nuse(a)\n')).toContain('const a = b\n;\n<A />')
  })

  it('keeps every line where it was, so that errors name the right one', () => {
    for (const code of ['<A />\n<B />\n', "import { A } from 'a'\n\n<A />\n", 'const a = b\n\n<A />\n\nuse(a)\n']) {
      const lines = asModule(code).split('\n')
      expect(lines.findIndex((line) => line.includes('<A />')) - code.split('\n').indexOf('<A />')).toBe(1)
    }
  })
})

describe('brokenLinks', () => {
  const page = fileURLToPath(new URL('../packages/ui/docs/guides/forms.md', import.meta.url))

  it('accepts files that exist, and other sites', () => {
    expect(brokenLinks(page, '[a](i18n.md) [b](../adapting.md#never) [c](https://example.com/x.md) `docs/index.md`')).toEqual([])
  })

  it('names links and paths that lead nowhere', () => {
    expect(brokenLinks(page, '[a](nothing.md)')).toEqual(['nothing.md'])
    expect(brokenLinks(page, 'Read `node_modules/minerva-ui-lib/docs/guides/nothing.md`.')).toEqual(['docs/guides/nothing.md'])
  })
})
