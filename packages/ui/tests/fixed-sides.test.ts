/*
 * The library is read from left to right and from right to left (ADR 0063). A class with a fixed side,
 * such as `pl-3`, stays where it is when everything around it is mirrored. Write `ps-3` instead.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const src = new URL('../src/', import.meta.url)

/** A class, with what may stand in front of it: variants such as `sm:`, and a minus. */
const FIXED = [
  // Space and position.
  /(?:scroll-)?[mp][lr]-[\w[(./-]+/,
  /(?:left|right)-(?:\d|\[|\(|auto|full|px)[^\s'"`]*/,
  // Borders, corners and alignment.
  /border-[lr](?![a-z])[^\s'"`]*/,
  /rounded-(?:[lr]|[tb][lr])(?![a-z])[^\s'"`]*/,
  /(?:text|float|clear)-(?:left|right)/,
  // Movement to the side.
  /translate-(?:x-)?(?:\d|\[|\(|full|px)[^\s'"`]*/,
  // Tailwind's own variants also match what is inside `dir="ltr"` on a page from right to left.
  /(?:rtl|ltr):[^\s'"`]+/,
  // The build of an app rewrites `:dir()` to a list of languages. Use `--along` and `--turn` (styles.css).
  /:dir\([^\s'"`]*/,
  // Inline styles.
  /(?:left|right|marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight):(?=\s+[`'"\d])/,
]
const CLASS = new RegExp(`(?<![\\w-])-?(?:${FIXED.map(({ source }) => source).join('|')})`, 'g')

/** The fixed sides that are right, and why. */
const allowed: readonly { file: string; names: readonly string[]; why: string }[] = [
  {
    file: 'lib/overlay.tsx',
    names: ['left-1/2', '-translate-x-1/2'],
    why: 'In the middle of the window, which is the same from both sides.',
  },
  {
    file: 'components/drawer.tsx',
    names: ['left:', 'right:', 'left-0', 'right-0', 'rounded-l-xl', 'rounded-r-xl', 'translate-x-full', '-translate-x-full'],
    why: '`left` and `right` are real sides. `start` and `end` have become one of them before they get here.',
  },
  {
    file: 'components/tooltip.tsx',
    names: ['-left-1', '-right-1'],
    why: 'The arrow for `side="left"` and `"right"`, which are real sides too.',
  },
  {
    file: 'components/navigation-menu.tsx',
    names: ['translate-x-1/2', '-translate-x-1/2'],
    why: 'Base UI measures on the screen whether the next trigger is left or right of the last one.',
  },
  {
    file: 'components/switch.tsx',
    names: ['translate-x-[calc(1rem*var(--along,1))]'],
    why: 'Multiplied with the direction.',
  },
  {
    file: 'minerva/week-calendar.tsx',
    names: ['translate-x-[calc(-50%*var(--along,1))]'],
    why: 'Multiplied with the direction: the dot lies on the edge of the day.',
  },
]

/** Without the comments, which may name any class. */
const code = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
const fixedIn = (text: string): string[] => code(text).match(CLASS) ?? []

const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(
  (path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path) && !/^(?:i18n|cli)\//.test(path),
)

describe('fixed sides', () => {
  it('finds one in each form', () => {
    for (const text of [
      `'pl-3'`,
      `'sm:-ml-1'`,
      `'pointer-coarse:right-0'`,
      `"before:left-0"`,
      `'border-l border-border'`,
      `'border-r-2'`,
      `'rounded-tr-lg'`,
      `'rounded-l'`,
      `'text-right'`,
      `'data-checked:translate-x-4'`,
      `'rtl:rotate-180'`,
      `'[&:dir(rtl)]:flex-row'`,
      `style={{ left: \`\${share}%\` }}`,
      `'mr-[3px]'`,
    ])
      expect(fixedIn(text), text).toHaveLength(1)
  })

  it('leaves alone what follows the line, and words that only look like a class', () => {
    for (const text of [
      `'ps-3 me-auto start-0 border-s rounded-e-lg text-start'`,
      `'-translate-y-1/2'`,
      `'border-ring'`,
      `'html-preview'`,
      `// 'pl-3'`,
      `side: 'left'`,
    ])
      expect(fixedIn(text), text).toEqual([])
  })

  it('has none in the components, except where a side is meant', () => {
    expect(files.length).toBeGreaterThan(100)
    const found = files.flatMap((file) => {
      const names = allowed.find((exception) => exception.file === file)?.names ?? []
      return fixedIn(readFileSync(new URL(file, src), 'utf8'))
        .filter((name) => !names.includes(name))
        .map((name) => `${file}: ${name}`)
    })
    expect(found, 'Use the class that follows the line, such as ps-3 for pl-3 and start-0 for left-0').toEqual([])
  })

  it('has no exception that nobody needs any more', () => {
    for (const { file, names } of allowed) {
      const found = fixedIn(readFileSync(new URL(file, src), 'utf8'))
      expect(
        names.filter((name) => !found.includes(name)),
        file,
      ).toEqual([])
    }
  })
})
