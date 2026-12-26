/*
 * Compiles the shipped styles.css with Tailwind itself and checks the spec 5.1 adaptations.
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compile } from 'tailwindcss'
import { beforeAll, describe, expect, it } from 'vitest'
import { colors, radius, shadows, spacing, text } from '../src/lib/tokens.ts'

const cssDir = resolve(dirname(fileURLToPath(import.meta.url)), '../css')
const require = createRequire(import.meta.url)

async function loadStylesheet(id: string, base: string): Promise<{ path: string; base: string; content: string }> {
  const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(base, id)
  return { path, base: dirname(path), content: await readFile(path, 'utf8') }
}

let build: (candidates: string[]) => string

beforeAll(async () => {
  const source = await readFile(resolve(cssDir, 'styles.css'), 'utf8')
  const compiler = await compile(source, { base: cssDir, loadStylesheet })
  build = (candidates) => compiler.build(candidates)
})

/** The declarations of one utility class in the compiled output. */
function rule(css: string, className: string): string {
  const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`\\.${escaped}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ''
}

describe('styles.css under Tailwind', () => {
  it('keeps Tailwind spacing: p-4 is 16px, h-10 is 40px (spec phase 1 gate)', () => {
    const css = build(['p-4', 'h-10', 'gap-2.5'])
    expect(css).toMatch(/--spacing:\s*0\.25rem/)
    expect(rule(css, 'p-4')).toContain('padding: calc(var(--spacing) * 4)')
    expect(rule(css, 'h-10')).toContain('height: calc(var(--spacing) * 10)')
    for (const s of spacing) expect(css).not.toMatch(new RegExp(`--spacing-${s.name}\\s*:`))
  })

  it('pairs every text role with its line height, and headlines with their spacing', () => {
    const css = build(text.map((t) => `text-${t.name}`))
    for (const t of text) {
      const body = rule(css, `text-${t.name}`)
      expect(body, t.name).toContain(`font-size: var(--text-${t.name})`)
      expect(body, t.name).toContain(`--text-${t.name}--line-height`)
    }
    expect(rule(css, 'text-display')).toContain('--text-display--letter-spacing')
    expect(rule(css, 'text-title')).toContain('--text-title--letter-spacing')
  })

  it('writes font sizes in rem: 64px is 4rem', () => {
    expect(build(['text-display'])).toMatch(/--text-display:\s*4rem/)
  })

  it("offers only Minerva's colours", () => {
    const css = build(['bg-red-500', 'text-blue-600', 'bg-ink', 'text-ink-muted', 'bg-paper'])
    expect(rule(css, 'bg-red-500')).toBe('')
    expect(rule(css, 'text-blue-600')).toBe('')
    expect(rule(css, 'bg-ink')).toContain('var(--color-ink)')
    expect(css).not.toMatch(/--color-red-500/)
  })

  it("has none of Tailwind's round corners and soft shadows", () => {
    const css = build(['rounded-2xl', 'shadow-md', 'shadow-2xl'])
    for (const name of ['rounded-2xl', 'shadow-md', 'shadow-2xl']) expect(rule(css, name), name).toBe('')
  })

  it('keeps emphasis on fonts without a medium weight: 500 and 600 are bold', () => {
    const css = build(['font-light', 'font-medium', 'font-semibold', 'font-thin'])
    expect(css).toMatch(/--font-weight-light:\s*400/)
    expect(css).toMatch(/--font-weight-medium:\s*700/)
    expect(css).toMatch(/--font-weight-semibold:\s*700/)
    expect(rule(css, 'font-thin')).toBe('')
  })

  it('has a utility for every colour, radius and shadow token', () => {
    const candidates = [...colors.map((c) => `bg-${c.name}`), ...radius.map((r) => `rounded-${r.name}`), ...shadows.map((s) => `shadow-${s.name}`)]
    const css = build(candidates)
    for (const candidate of candidates) expect(rule(css, candidate), candidate).not.toBe('')
  })

  it("maps shadcn's muted to the wash surface and follows the ground", () => {
    const css = build(['bg-muted', 'bg-card', 'text-muted-foreground'])
    expect(rule(css, 'bg-muted')).toContain('background-color: var(--muted)')
    expect(rule(css, 'bg-card')).toContain('background-color: var(--card)')
    expect(css).toMatch(/:root,\s*\[data-ground='paper'\]\s*\{[^}]*--muted:\s*#F2F2F2/)
    expect(css).toMatch(/\[data-ground='night'\]\s*\{[^}]*--card:\s*#141414/)
  })

  it('follows the system before the app starts, only on a page that asks for it', () => {
    const css = build(['bg-card'])
    const night = /\[data-ground='night'\]\s*\{([^}]*)\}/.exec(css)?.[1]?.replace(/\s+/g, ' ').trim()
    const system = /@media \(prefers-color-scheme: dark\)\s*\{\s*\[data-ground='system'\]\s*\{([^}]*)\}/.exec(css)?.[1]?.replace(/\s+/g, ' ').trim()
    expect(night).toContain('color-scheme: dark;')
    expect(system).toBe(night)
    expect(css.match(/prefers-color-scheme/g)).toHaveLength(1)
  })
})
