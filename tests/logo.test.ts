import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readArtwork } from '../scripts/generate-logo.ts'
import { assertSafeSvg } from '../scripts/lib/safe-svg.ts'

/* Threat model TM13: an SVG that carries more than a drawing must not reach the logo. */

/** One element. The samples are built from parts, because Biome's noSecrets takes whole tags for keys. */
function element(name: string, attributes: Record<string, string> = {}, inside = ''): string {
  const list = Object.entries(attributes).map(([key, value]) => ` ${key}="${value}"`)
  return `<${name}${list.join('')}>${inside}</${name}>`
}
const svg = (inside: string, extra: Record<string, string> = {}): string => element('svg', { viewBox: '0 0 16 16', ...extra }, inside)
const pathWith = (attributes: Record<string, string>): string =>
  element('path', { fill: 'currentColor', d: 'M0 0H4V4Z', ...attributes }).replace('></path>', '/>')
const path = pathWith({})
const elsewhere = 'https://evil.example/a.svg'

describe('assertSafeSvg', () => {
  it.each([
    ['script', svg(element('script', {}, 'alert(1)'))],
    ['prefixed script', svg(element('svg:script', {}, 'alert(1)'))],
    ['event handler', svg(path, { onload: 'alert(1)' })],
    ['foreignObject', svg(element('foreignObject'))],
    ['embedded image', svg(element('image', { href: 'data:image/png' }))],
    ['external use', svg(element('use', { href: elsewhere }))],
    ['script link', svg(element('a', { href: 'javascript:alert(1)' }, path))],
    ['style import', svg(element('style', {}, `@import "${elsewhere}";`))],
    ['external url()', svg(pathWith({ fill: `url(${elsewhere})` }))],
    ['animation', svg(element('animate', { to: 'M0 0' }))],
    ['DOCTYPE', `<!DOCTYPE svg>${svg(path)}`],
  ])('refuses %s', (_name, source) => {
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
