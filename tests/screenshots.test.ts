import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { missingStories, shots } from '../scripts/lib/shots.ts'

const index = { entries: { 'screens-queue--selected': { type: 'story' }, 'screens-queue--docs': { type: 'docs' } } }

describe('the stories behind the pictures of the README', () => {
  it('accepts a story that Storybook has', () => {
    expect(missingStories([{ file: 'queue', story: 'screens-queue--selected' }], index)).toEqual([])
  })

  it('names the picture and the story when the story is gone', () => {
    expect(missingStories([{ file: 'queue', story: 'screens-queue--renamed' }], index)).toEqual([
      'docs/screenshots/queue.png: Storybook has no story "screens-queue--renamed". Change it in scripts/lib/shots.ts.',
    ])
  })

  it('refuses a docs page, which is not a story', () => {
    expect(missingStories([{ file: 'queue', story: 'screens-queue--docs' }], index)).toHaveLength(1)
  })
})

describe('the pictures', () => {
  const root = new URL('../', import.meta.url)
  const files = shots.map(({ file }) => `${file}.png`).sort()

  it('all come from the script, and nothing else lies in the folder', () => {
    const pictures = readdirSync(new URL('docs/screenshots/', root)).filter((name) => name.endsWith('.png'))
    expect(pictures.sort()).toEqual(files)
  })

  it('all stand in the README', () => {
    const shown = [...readFileSync(new URL('README.md', root), 'utf8').matchAll(/docs\/screenshots\/([\w-]+\.png)/g)].map((match) => match[1])
    expect([...new Set(shown)].sort()).toEqual(files)
  })
})
