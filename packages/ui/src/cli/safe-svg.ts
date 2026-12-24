/* Shared by the icon generator and scripts/generate-logo.ts, so both refuse the same files (spec 6.6). */

/** Rejects anything in an SVG that could run code, load a file, or render differently elsewhere. */
export function assertSafeSvg(svg: string): void {
  const problems: string[] = []
  const tag = (name: string): RegExp => new RegExp(`<\\s*(?:[\\w.-]+:)?${name}\\b`, 'i')

  if (/<!(?:DOCTYPE|ENTITY)/i.test(svg)) problems.push('DOCTYPE or ENTITY')
  if (/<\?(?!xml\s)/i.test(svg)) problems.push('processing instruction')
  for (const name of ['script', 'foreignObject', 'image', 'iframe', 'animate', 'set', 'handler']) {
    if (tag(name).test(svg)) problems.push(`<${name}>`)
  }
  if (tag('text').test(svg)) problems.push('<text>, convert it to outlines')
  if (/[\s"'/]on[a-z]+\s*=/i.test(svg)) problems.push('event handler attribute')
  if (/@import/i.test(svg)) problems.push('@import')
  for (const [, , value = ''] of svg.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gis)) {
    if (!value.trim().startsWith('#')) problems.push('link that leaves the file')
  }
  if (/\bhref\s*=\s*[^"'\s]/i.test(svg)) problems.push('unquoted href')
  for (const [, value = ''] of svg.matchAll(/url\(\s*["']?([^"')]*)/gi)) {
    if (!value.trim().startsWith('#')) problems.push('url() that leaves the file')
  }
  if (problems.length > 0) {
    throw new Error(`The SVG contains: ${[...new Set(problems)].join('; ')}. Clean the file and try again.`)
  }
}
