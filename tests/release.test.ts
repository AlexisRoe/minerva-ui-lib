import { describe, expect, it } from 'vitest'
import { npmStatus } from '../scripts/npm-status.ts'
import { checkSbom } from '../scripts/prepare-release.ts'

describe('npmStatus', () => {
  it('does not stage a package that is not on npm yet', () => {
    expect(npmStatus(404, undefined, '0.1.0')).toEqual({ stage: false, reason: expect.stringContaining('by hand') })
  })

  it('stages a new version of a package on npm', () => {
    expect(npmStatus(200, { versions: { '0.1.0': {} } }, '0.1.1').stage).toBe(true)
  })

  it('does not stage a version twice', () => {
    expect(npmStatus(200, { versions: { '0.1.0': {} } }, '0.1.0')).toEqual({ stage: false, reason: '0.1.0 is already on npm.' })
  })

  it.each([
    [500, undefined],
    [429, undefined],
    [200, undefined],
    [200, { error: 'no' }],
    [200, { versions: null }],
  ])('fails on status %i with %o, instead of guessing', (status, body) => {
    expect(() => npmStatus(status, body, '0.1.0')).toThrow(`status ${status}`)
  })
})

describe('checkSbom', () => {
  const manifest = { name: 'minerva-ui-lib', version: '0.1.0', dependencies: { '@base-ui/react': '1.10.0', clsx: '2.1.1' } }
  const component = { name: 'minerva-ui-lib', version: '0.1.0' }
  const components = [
    { group: '@base-ui', name: 'react', version: '1.10.0' },
    { name: 'clsx', version: '2.1.1' },
  ]

  it('accepts a complete one', () => {
    expect(checkSbom({ metadata: { component }, components }, manifest)).toEqual([])
  })

  it('refuses one about the workspace', () => {
    expect(checkSbom({ metadata: { component: { name: 'minerva-ui-lib-workspace', version: '0.0.0' } }, components }, manifest)).toEqual([
      expect.stringContaining('minerva-ui-lib-workspace@0.0.0'),
    ])
  })

  it('misses a dependency, also one in another version or without its scope', () => {
    const wrong = [
      { name: 'react', version: '1.10.0' },
      { name: 'clsx', version: '2.1.0' },
    ]
    expect(checkSbom({ metadata: { component }, components: wrong }, manifest)).toEqual([
      'The SBOM does not list @base-ui/react@1.10.0.',
      'The SBOM does not list clsx@2.1.1.',
    ])
  })

  it('refuses an empty one', () => {
    expect(checkSbom({}, manifest)).toHaveLength(3)
  })
})
