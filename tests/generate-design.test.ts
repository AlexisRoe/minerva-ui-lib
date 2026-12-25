import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { motion } from '../packages/ui/src/lib/tokens.ts'
import { frontMatter, withFrontMatter } from '../scripts/generate-design.ts'

const root = new URL('../', import.meta.url)
const page = readFileSync(new URL('docs/design/DESIGN.md', root), 'utf8')

describe('front matter of DESIGN.md', () => {
  it('replaces the old one and keeps the text, also a line in it', () => {
    expect(withFrontMatter('---\nname: Old\n---\n\n# Text\n\n---\n')).toBe(`${frontMatter()}\n# Text\n\n---\n`)
    expect(withFrontMatter('# Text\n')).toBe(`${frontMatter()}\n# Text\n`)
    expect(() => withFrontMatter('---\nname: Old\n')).toThrow('no end')
  })

  it('gives both grounds as colours, not as names of the palette', () => {
    const lines = frontMatter().split('\n')
    expect(lines.filter((line) => line.startsWith('    primary: '))).toEqual(['    primary: "#000000"', '    primary: "#FFFFFF"'])
    const colors = lines.slice(lines.indexOf('colors:') + 1, lines.indexOf('typography:')).filter((line) => line.startsWith('    '))
    for (const line of colors) expect(line).toMatch(/: "(#|rgba?\()[^"]+"$/)
  })
})

describe('text of DESIGN.md', () => {
  it("opens with the sections of Google's format, in their order (ADR 0045)", () => {
    const sections = [...page.matchAll(/^## (.+)$/gm)].map((match) => match[1])
    expect(sections.slice(0, 10)).toEqual([
      'Overview',
      'Colors',
      'Typography',
      'Layout',
      'Elevation & Depth',
      'Shapes',
      'Motion & Micro-interaction',
      'Voice & Content Strategy',
      'Components',
      "Do's and Don'ts",
    ])
    expect(new Set(sections).size).toBe(sections.length)
  })
})

describe('motion tokens', () => {
  it('are the only durations in the components, and each is used', () => {
    const src = new URL('packages/ui/src/', root)
    const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((file) => /(?<!\.test)\.tsx?$/.test(file))
    const used = new Set(
      files.flatMap((file) => [...readFileSync(new URL(file, src), 'utf8').matchAll(/\bduration-(\d+)\b/g)].map((match) => Number(match[1]))),
    )
    used.delete(0)
    expect([...used].sort((a, b) => a - b)).toEqual(motion.map((token) => token.duration))
  })
})
