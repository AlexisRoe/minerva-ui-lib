import { describe, expect, it } from 'vitest'
import { checkBuilt, checkSources, PACKAGES } from '../scripts/check-isolated.ts'

const calendar = 'packages/ui/src/components/calendar.tsx'
const [picker] = PACKAGES

describe('checkSources', () => {
  it('accepts the package in the calendar', () => {
    expect(checkSources([{ path: calendar, text: `import { DayPicker } from '${picker}'\n` }])).toEqual([])
  })

  it.each(PACKAGES)('refuses %s in every other file', (name) => {
    for (const path of ['packages/ui/src/components/date-picker.tsx', 'packages/ui/src/lib/dates.ts', 'apps/docs/src/a.stories.tsx', 'tests/a.test.ts']) {
      expect(checkSources([{ path, text: `import { x } from '${name}'\n` }])).toEqual([expect.stringContaining(`${path} imports ${name}.`)])
    }
  })

  it.each([
    ['a type', (name: string) => `import type { DateRange } from "${name}"`],
    ['several lines', (name: string) => `import {\n  x,\n} from '${name}'`],
    ['an export', (name: string) => `export * from '${name}'`],
    ['a part of it', (name: string) => `import { de } from '${name}/locale'`],
    ['only its effect', (name: string) => `import '${name}'`],
    ['a late import', (name: string) => `await import('${name}')`],
    ['a late import with a comment', (name: string) => `await import(/* late */ '${name}')`],
    ['require', (name: string) => `const x = require("${name}")`],
    ['a stylesheet', (name: string) => `@import "${name}/style.css";`],
    ['a stylesheet by url', (name: string) => `@import url('${name}/style.css');`],
  ])('finds %s', (_, code) => {
    for (const name of PACKAGES) expect(checkSources([{ path: 'packages/ui/src/app/index.tsx', text: code(name) }])).toHaveLength(1)
  })

  it.each([`${picker}/style.css`, `${picker}/locale`, 'date-fns', '@date-fns/tz'])('refuses %s even in the calendar', (name) => {
    expect(checkSources([{ path: calendar, text: `import '${name}'\n` }])).toEqual([expect.stringContaining(name)])
  })

  it('leaves other packages and words alone', () => {
    const text = `import { x } from '${picker}-extra'\n// Not from ${picker}.\n`
    expect(checkSources([{ path: 'packages/ui/src/lib/dates.ts', text }])).toEqual([])
  })

  it('allows the entry in the package.json of the library only', () => {
    const text = JSON.stringify({ dependencies: { [picker]: 'catalog:' } })
    expect(checkSources([{ path: 'packages/ui/package.json', text }])).toEqual([])
    expect(checkSources([{ path: 'apps/docs/package.json', text }])).toEqual([expect.stringContaining('apps/docs/package.json')])
    const direct = JSON.stringify({ devDependencies: { 'date-fns': '4.4.0' } })
    expect(checkSources([{ path: 'packages/ui/package.json', text: direct }])).toEqual([expect.stringContaining('date-fns')])
  })
})

describe('checkBuilt', () => {
  it('accepts the package in the code of the calendar', () => {
    const files = [
      { path: 'dist/components/calendar.mjs', text: `import { DayPicker } from "${picker}";` },
      { path: 'dist/components/calendar.d.mts', text: 'export declare function Calendar(): void' },
    ]
    expect(checkBuilt(files)).toEqual([])
  })

  it.each(PACKAGES)('refuses types of %s, also those of the calendar', (name) => {
    const text = `import { DateRange } from "${name}";`
    for (const path of ['dist/components/calendar.d.mts', 'dist/components/date-picker.d.mts'])
      expect(checkBuilt([{ path, text }])).toEqual([expect.stringContaining(path)])
  })

  it('refuses a type that TypeScript wrote by its address', () => {
    const text = `export declare const x: import("${picker}").DateRange;`
    expect(checkBuilt([{ path: 'dist/components/calendar.d.mts', text }])).toHaveLength(1)
  })

  it('refuses the package in other code', () => {
    expect(checkBuilt([{ path: 'dist/app/index.mjs', text: `import "${picker}";` }])).toEqual([expect.stringContaining('dist/app/index.mjs')])
  })
})
