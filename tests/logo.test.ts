import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { assertSafeSvg } from '../packages/ui/src/cli/safe-svg.ts'
import { element, hostileSvgs, path, pathWith, svg } from '../packages/ui/tests/fixtures/svg.ts'
import { readArtwork } from '../scripts/generate-logo.ts'

/* Threat model TM13: an SVG that carries more than a drawing must not reach the logo. */

describe('assertSafeSvg', () => {
  it.each(hostileSvgs)('refuses %s', (_name, source) => {
    expect(() => assertSafeSvg(source)).toThrow(/The SVG contains/)
    expect(() => readArtwork(source)).toThrow()
  })
})

describe('readArtwork', () => {
  it('reads a drawing made of paths', () => {
    expect(readArtwork(svg(path))).toEqual({ width: 16, height: 16, paths: [{ d: 'M0 0H4V4Z', transform: 'translate(0 0)', fillRule: 'nonzero' }] })
  })

  it.each([
    ['another element', svg(path + element('circle', { r: '4' })), /Only <path>/],
    ['editor metadata', svg(element('metadata', {}, 'Editor') + path), /Only <path>/],
    ['a colour of its own', svg(pathWith({ fill: 'blue' })), /Unexpected fill/],
    ['an unknown attribute', svg(pathWith({ style: 'color:blue' })), /Unexpected attribute/],
    ['data that is not a path', svg(pathWith({ d: "M0 0' + x" })), /not a path/],
    ['no path', svg(''), /no path/],
    ['no viewBox', svg(path, { viewBox: '' }), /viewBox/],
  ])('stops on %s instead of dropping it', (_name, source, message) => {
    expect(() => readArtwork(source)).toThrow(message)
  })

  it('reads the three supplied files', () => {
    for (const name of ['lockup-currentcolor', 'mark-currentcolor', 'mark-small-ink']) {
      const source = readFileSync(new URL(`../packages/ui/assets/logo/minerva-${name}.svg`, import.meta.url), 'utf8')
      expect(readArtwork(source).paths.length).toBeGreaterThan(0)
    }
  })
})
