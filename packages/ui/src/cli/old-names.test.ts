import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { findOldNames } from './old-names.ts'

/** What is found in one file, as "line name". */
const find = async (text: string, file = 'src/a.tsx', others: Record<string, string> = {}): Promise<string[]> =>
  (await findOldNames(new Map([...Object.entries(others), [file, text]]))).found.map(({ line, name }) => `${line} ${name}`)

/* Each case: `=== file | what is found | ...`, then the text of the file. */
const cases = readFileSync(new URL('../../tests/fixtures/old-names.txt', import.meta.url), 'utf8')
  .split(/^=== /m)
  .slice(1)
  .map((part) => {
    const [head = '', ...text] = part.trimEnd().split('\n')
    const [file = '', ...expected] = head.split(' | ')
    return { file, expected, text: text.join('\n') }
  })
const quiet = cases.filter(({ expected }) => expected.length === 0)

it.each(cases.filter((entry) => !quiet.includes(entry)))('finds the old name in $file: $text', async ({ file, text, expected }) => {
  expect(await find(text, file)).toEqual(expected)
})

it.each(quiet)('stays quiet about $file: $text', async ({ file, text }) => {
  expect(await find(text, file)).toEqual([])
})

it.each([
  ['font-medium', '@theme { --font-weight-medium: 500; }'],
  ['font-ui', '@theme inline {\n  --radius: 0;\n  --font-ui: Georgia;\n}'],
  ['rounded-tool', '@utility rounded-tool { border-radius: 2px }'],
  ['shadow-card-ring', '.a { color: red }\n.shadow-card-ring { box-shadow: none }'],
])('accepts %s from an app that defines it', async (name, css) => {
  const text = `const a = <b className="${name}" />`
  expect(await find(text, 'src/a.tsx', { 'src/app.css': css })).toEqual([])
  expect(await find(text, 'src/a.tsx', { 'src/app.css': `/* ${css} */` })).toEqual([`1 ${name}`])
})

it('does not take a rule about an element inside something for a definition', async () => {
  expect(await find('const a = <b className="font-medium" />', 'src/a.tsx', { 'src/app.css': '.card .font-medium { color: red }' })).toEqual(['1 font-medium'])
})

it.each(['\n', '\r\n'])('names the right line, with the line ending %j', async (end) => {
  const code = ["const a = '😀 ü'", 'const b = (', '  <b', '    className={`', '      p-4', '      font-medium', '      font-semibold`}', '  />', ')']
  expect(await find(code.join(end))).toEqual(['6 font-medium', '7 font-semibold'])
  expect(await find(['<!--', '-->', '<html', '  data-ground="paper">'].join(end), 'index.html')).toEqual(['4 data-ground="paper"'])
  expect(await find(['/*', '*/', '.a {', '  @apply p-4', '    font-medium;', '}'].join(end), 'src/a.css')).toEqual(['5 font-medium'])
})

it('reports a name once for each line', async () => {
  expect(await find(['const a = "font-medium hover:font-medium"', 'const b = "font-medium"'].join('\n'))).toEqual(['1 font-medium', '2 font-medium'])
})

it('names a file that it cannot read, and still looks at the others', async () => {
  const result = await findOldNames(
    new Map([
      ['src/broken.ts', 'const <'],
      ['src/a.ts', "cn('font-medium')"],
    ]),
  )
  expect(result.unreadable).toEqual(['src/broken.ts'])
  expect(result.found).toMatchObject([{ file: 'src/a.ts', line: 1, name: 'font-medium' }])
})
