import { describe, expect, it } from 'vitest'
import { cn } from './cn.ts'
import { radius, shadows, text } from './tokens.ts'

describe('cn', () => {
  it('keeps a custom text role beside a colour (spec phase 1 gate)', () => {
    expect(cn('text-label text-white')).toBe('text-label text-white')
  })

  it.each(text.map((t) => t.name))('keeps text-%s beside text-ink and lets a later role win', (name) => {
    expect(cn(`text-${name} text-ink`)).toBe(`text-${name} text-ink`)
    expect(cn('text-body', `text-${name}`)).toBe(name === 'body' ? 'text-body' : `text-${name}`)
  })

  it.each(radius.map((r) => r.name))('treats rounded-%s as a radius', (name) => {
    expect(cn('rounded-sm', `rounded-${name}`)).toBe(`rounded-${name}`)
  })

  it('lets rounded-tool replace rounded-lg (spec 5.1)', () => {
    expect(cn('rounded-lg rounded-tool')).toBe('rounded-tool')
  })

  it.each(shadows.map((s) => s.name))('treats shadow-%s as a shadow, not a colour', (name) => {
    expect(cn(name === 'card' ? 'shadow-raised' : 'shadow-card', `shadow-${name}`)).toBe(`shadow-${name}`)
    expect(cn(`shadow-${name} shadow-black`)).toBe(`shadow-${name} shadow-black`)
  })

  it('merges conditional classes like clsx', () => {
    expect(cn('p-4', false, undefined, { 'p-6': true })).toBe('p-6')
  })
})
