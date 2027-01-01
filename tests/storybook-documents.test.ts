import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { documents } from '../apps/docs/.storybook/documents.ts'

const src = new URL('../apps/docs/src/', import.meta.url)
const imported = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.mdx'))
  .flatMap((name) => {
    const page = new URL(name, src)
    return [...readFileSync(page, 'utf8').matchAll(/from '([^']+\.md)\?raw'/g)].map(([, path = '']) => fileURLToPath(new URL(path, page)))
  })
const load = (id: string): string | undefined => documents().load.call(undefined, id)?.code
const textOf = (code: string | undefined): string => JSON.parse((code ?? '').replace('export default ', '')) as string

describe('the documents in Storybook', () => {
  it('are shown without their header, all of them', () => {
    expect(imported.length).toBeGreaterThan(100)
    const shown = imported.map((file) => ({ file, text: textOf(load(`${file}?raw`)) }))
    expect(shown.filter(({ text }) => !text.startsWith('# ')).map(({ file }) => file)).toEqual([])
    expect(shown.filter(({ file, text }) => !readFileSync(file, 'utf8').endsWith(text)).map(({ file }) => file)).toEqual([])
  })

  it('are the only files that it loads', () => {
    for (const id of ['/a.md', '/a.mdx', '/a.svg?raw', '/a.md?url']) expect(load(id), id).toBeUndefined()
  })
})
