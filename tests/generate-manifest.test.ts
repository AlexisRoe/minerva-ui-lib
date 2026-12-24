import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { firstSentence, type ManifestComponent, type ManifestToken, readStory, section, tokens } from '../scripts/generate-manifest.ts'

const manifest = JSON.parse(readFileSync(new URL('../packages/ui/manifest.json', import.meta.url), 'utf8')) as {
  components: ManifestComponent[]
  tokens: ManifestToken[]
}

describe('reading a page', () => {
  it('takes one section, also the last', () => {
    const page = '# A\n\n## One\n\nFirst.\n\n## Two\n\nSecond.\n'
    expect(section(page, 'One')).toBe('First.')
    expect(section(page, 'Two')).toBe('Second.')
    expect(() => section(page, 'Three')).toThrow('no section "## Three"')
  })

  it('ends a sentence neither in an address nor in a quotation', () => {
    expect(firstSentence('Shows example.com in\na line. And more.')).toBe('Shows example.com in a line.')
    expect(firstSentence('Says "Released. Undo". Then goes.')).toBe('Says "Released. Undo".')
    expect(firstSentence('No full stop')).toBe('No full stop')
  })
})

describe('readStory', () => {
  it('takes both grounds unless the story limits them', () => {
    expect(readStory("title: 'Components/Button',")).toEqual({ title: 'Components/Button', grounds: ['paper', 'night'] })
    expect(readStory("title: 'Minerva/InfoFlag', parameters: { grounds: ['paper'] }").grounds).toEqual(['paper'])
  })
})

describe('the manifest', () => {
  it('answers every question for every component', () => {
    for (const component of manifest.components) {
      expect(component.purpose, component.name).not.toBe('')
      expect(component.useInstead.length, component.name).toBeGreaterThan(0)
      expect(component.parts.length, component.name).toBeGreaterThan(0)
      expect(component.import, component.name).toMatch(/^minerva-ui-lib\//)
    }
  })

  it('names only import paths the package exports', () => {
    const { exports } = JSON.parse(readFileSync(new URL('../packages/ui/package.json', import.meta.url), 'utf8')) as { exports: Record<string, unknown> }
    const paths = Object.keys(exports).map((path) => path.replace('.', 'minerva-ui-lib'))
    expect(manifest.components.map((component) => component.import).filter((path) => !paths.includes(path))).toEqual([])
  })

  it('mentions nothing that only this repository knows', () => {
    expect(JSON.stringify(manifest)).not.toMatch(/\bspec \d|\bADR \d/)
  })

  it('gives each token a class that Tailwind makes, or none', () => {
    const theme = readFileSync(new URL('../packages/ui/css/theme.css', import.meta.url), 'utf8')
    expect(
      tokens()
        .filter((token) => !theme.includes(`${token.variable}:`))
        .map((token) => token.variable),
    ).toEqual([])
    expect(tokens().find((token) => token.name === 'primary-fill')?.class).toBe('[background:var(--primary-fill)]')
  })
})
