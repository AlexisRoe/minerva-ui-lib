// Spec section 11.1: the minimum versions in check-prerequisites.cjs must match engines and
// devEngines, so the hint people get and the version pnpm enforces cannot drift apart.

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const { NEEDS } = require('../packages/ui/bin/check-prerequisites.cjs') as { NEEDS: Record<string, { min: string }> }

type Manifest = {
  engines?: { node?: string }
  devEngines?: { runtime?: { name: string; version: string }; packageManager?: { name: string; version: string } }
}
const read = (path: string): Manifest => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as Manifest

const root = read('../package.json')
const library = read('../packages/ui/package.json')

describe('prerequisite minimums', () => {
  it('match engines.node in the root and in the published package', () => {
    expect(root.engines?.node).toBe(`>=${NEEDS.node?.min}`)
    expect(library.engines?.node).toBe(`>=${NEEDS.node?.min}`)
  })

  it('match devEngines in the root', () => {
    expect(root.devEngines?.runtime).toMatchObject({ name: 'node', version: `>=${NEEDS.node?.min}` })
    expect(root.devEngines?.packageManager).toMatchObject({ name: 'pnpm', version: `>=${NEEDS.pnpm?.min}` })
  })

  it('accept the exact pnpm and Node versions this repository pins', () => {
    const { atLeast, parse } = require('../packages/ui/bin/check-prerequisites.cjs') as {
      atLeast: (a: unknown, b: unknown) => boolean
      parse: (text: string) => unknown
    }
    const pinnedPnpm = (root as { packageManager?: string }).packageManager?.split('@')[1] ?? ''
    const pinnedNode = readFileSync(new URL('../.node-version', import.meta.url), 'utf8').trim()
    expect(atLeast(parse(pinnedPnpm), parse(NEEDS.pnpm?.min ?? ''))).toBe(true)
    expect(atLeast(parse(pinnedNode), parse(NEEDS.node?.min ?? ''))).toBe(true)
  })
})
