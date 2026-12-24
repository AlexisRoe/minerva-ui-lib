/* SVG samples for the logo and the icon generator (threat model TM13). */

/** One element. The samples are built from parts, because Biome's noSecrets takes whole tags for keys. */
export function element(name: string, attributes: Record<string, string> = {}, inside = ''): string {
  const list = Object.entries(attributes).map(([key, value]) => ` ${key}="${value}"`)
  return `<${name}${list.join('')}>${inside}</${name}>`
}

export const svg = (inside: string, extra: Record<string, string> = {}): string =>
  element('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 16 16', ...extra }, inside)

export const pathWith = (attributes: Record<string, string>): string =>
  element('path', { fill: 'currentColor', d: 'M0 0H4V4Z', ...attributes }).replace('></path>', '/>')

export const path: string = pathWith({})
const elsewhere = 'https://evil.example/a.svg'

/** Files that carry more than a drawing. Each must be refused. */
export const hostileSvgs: [string, string][] = [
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
]
