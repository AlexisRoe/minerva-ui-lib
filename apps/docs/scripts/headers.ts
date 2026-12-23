#!/usr/bin/env node
/*
 * The last step of `pnpm build:docs` (spec 10.2). Storybook's HTML has inline scripts, which the
 * strict policy blocks. Instead of 'unsafe-inline', this hashes each inline script and writes
 * storybook-static/_headers for Cloudflare. It fails on anything a hash cannot allow.
 *
 * `style-src 'unsafe-inline'` and `frame-ancestors 'self'` are exceptions for this site only,
 * because Storybook injects styles and frames its own preview. They never reach
 * minerva-ui-lib/headers.
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const OUT = new URL('../storybook-static/', import.meta.url)
const MAX_LINE = 2000

/**
 * Inline scripts: <script> elements without src. Their text is what the browser hashes. Like the
 * HTML parser, any `</script` ends the element, whatever follows it up to `>`.
 */
export function inlineScripts(html: string): string[] {
  const scripts: string[] = []
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
    const attributes = match[1] ?? ''
    if (/\bsrc\s*=/i.test(attributes)) continue
    // Data blocks never run, so CSP ignores them. An import map does run through CSP and is hashed.
    if (/\btype\s*=\s*["']?application\/(ld\+)?json/i.test(attributes)) continue
    scripts.push(match[2] ?? '')
  }
  return scripts
}

/** Inline event handlers and javascript: URLs cannot be allowed by a hash without 'unsafe-hashes'. */
export function unhashable(html: string): string[] {
  const found: string[] = []
  for (const match of html.matchAll(/<[a-z][^>]*\s(on[a-z]+)\s*=/gi)) found.push(`inline handler ${match[1]}`)
  if (/(href|src|action)\s*=\s*["']?\s*javascript:/i.test(html)) found.push('javascript: URL')
  return found
}

export const sha256 = (text: string): string => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`

export function storybookPolicy(hashes: readonly string[]): string {
  return [
    "default-src 'none'",
    `script-src 'self' ${hashes.join(' ')}`.trimEnd(),
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'self'",
  ].join('; ')
}

export function headersFile(policy: string): string {
  const lines = [
    '/*',
    `  Content-Security-Policy: ${policy}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    '  Cross-Origin-Opener-Policy: same-origin',
    '  Strict-Transport-Security: max-age=63072000',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    // No long Cache-Control for /assets/*: Cloudflare would send it with a 404 too, and Chrome then
    // keeps a file that was missing during a deploy as missing for a year (spec 10.2). Cloudflare's
    // default asks again each time and downloads only what changed.
  ]
  const long = lines.find((l) => l.length > MAX_LINE)
  if (long) throw new Error(`A _headers line has ${long.length} characters; Cloudflare allows ${MAX_LINE}. Too many inline scripts?`)
  return `${lines.join('\n')}\n`
}

function main(): void {
  const pages = readdirSync(OUT).filter((f) => f.endsWith('.html'))
  if (!pages.includes('index.html') || !pages.includes('iframe.html'))
    throw new Error('storybook-static has no index.html or iframe.html. Run storybook build first.')
  const hashes = new Set<string>()
  const problems: string[] = []
  for (const page of pages) {
    const html = readFileSync(new URL(page, OUT), 'utf8')
    for (const script of inlineScripts(html)) hashes.add(sha256(script))
    for (const p of unhashable(html)) problems.push(`${page}: ${p}`)
  }
  if (problems.length > 0) throw new Error(`Cannot allow these with a hash:\n${problems.join('\n')}`)
  writeFileSync(new URL('_headers', OUT), headersFile(storybookPolicy([...hashes].sort())))
  console.log(`Wrote storybook-static/_headers: ${hashes.size} inline script hashes from ${pages.join(', ')}.`)
}

if (import.meta.main) main()
