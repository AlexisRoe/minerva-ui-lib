import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const src = new URL('../apps/docs/src/', import.meta.url)
const stories = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.stories.tsx'))
  .map((path) => ({ path, title: /\btitle: '([^']+)'/.exec(readFileSync(new URL(path, src), 'utf8'))?.[1] ?? '' }))
const inFolder = (folder: string): typeof stories => stories.filter(({ path }) => path.startsWith(`${folder}/`))

describe('the groups in Storybook', () => {
  it('has every view in the group of its folder', () => {
    const views = inFolder('views')
    expect(views.length).toBeGreaterThan(0)
    expect(views.filter(({ path, title }) => !title.toLowerCase().startsWith(`${path.split('/').slice(0, 2).join('/')}/`))).toEqual([])
  })

  it('has every pattern directly below "Patterns"', () => {
    const patterns = inFolder('patterns')
    expect(patterns.length).toBeGreaterThan(0)
    expect(patterns.filter(({ title }) => !/^Patterns\/[^/]+$/.test(title))).toEqual([])
  })

  it('has no other place for whole pages', () => {
    const groups = new Set(stories.map(({ title }) => title.split('/')[0]))
    expect([...groups].sort()).toEqual(['Components', 'Foundations', 'Hooks', 'Minerva', 'Patterns', 'Security', 'Views'])
  })
})
