/*
 * A small static file server for the CSP tests (spec section 12). It sends the headers a deploy
 * would send, so the browser enforces the real policy. Local only, bound to 127.0.0.1.
 */
import { type FileHandle, open } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize, sep } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
}

export interface HeaderRule {
  pattern: string
  set: Record<string, string>
  remove: string[]
}

/** Parses Cloudflare's `_headers` format: a path pattern, then indented `Name: value` or `! Name`. */
export function parseHeadersFile(text: string): HeaderRule[] {
  const rules: HeaderRule[] = []
  for (const line of text.split('\n')) {
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue
    if (!/^\s/.test(line)) {
      rules.push({ pattern: line.trim(), set: {}, remove: [] })
      continue
    }
    const rule = rules.at(-1)
    if (!rule) throw new Error(`_headers: "${line}" has no path above it.`)
    const body = line.trim()
    if (body.startsWith('!')) rule.remove.push(body.slice(1).trim())
    else {
      const colon = body.indexOf(':')
      rule.set[body.slice(0, colon).trim()] = body.slice(colon + 1).trim()
    }
  }
  return rules
}

function matches(pattern: string, path: string): boolean {
  const regex = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`)
  return regex.test(path)
}

export function headersFor(rules: readonly HeaderRule[], path: string): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const rule of rules) {
    if (!matches(rule.pattern, path)) continue
    for (const name of rule.remove) delete headers[name]
    Object.assign(headers, rule.set)
  }
  return headers
}

export interface StaticServer {
  url: string
  close: () => Promise<void>
}

/** Opens a regular file for reading, or returns undefined. */
async function openFile(file: string): Promise<FileHandle | undefined> {
  const handle = await open(file, 'r').catch(() => undefined)
  if (handle === undefined) return undefined
  if ((await handle.stat()).isFile()) return handle
  await handle.close()
  return undefined
}

export async function serveStatic(root: string, headers: (path: string) => Record<string, string>, spaFallback = false): Promise<StaticServer> {
  const base = normalize(root + sep)
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
    let file = normalize(join(base, path.endsWith('/') ? `${path}index.html` : path))
    if (!file.startsWith(base)) {
      res.writeHead(403).end()
      return
    }
    // Check and read through one handle, so the file cannot change between the two.
    let handle = await openFile(file)
    if (handle === undefined && spaFallback) {
      file = join(base, 'index.html')
      handle = await openFile(file)
    }
    if (handle === undefined) {
      res.writeHead(404).end()
      return
    }
    const body = await handle.readFile().finally(() => handle.close())
    const known = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', ...headers(path) }
    // One part of a file, as `fromUrl` asks for it. A page of the app is always sent whole, as most servers do.
    const [, from, to] = (extname(file) === '.html' ? null : /^bytes=(\d+)-(\d+)$/.exec(req.headers.range ?? '')) ?? []
    if (from === undefined || to === undefined) {
      res.writeHead(200, known).end(body)
      return
    }
    const part = body.subarray(Number(from), Number(to) + 1)
    if (part.length === 0) res.writeHead(416, { ...known, 'Content-Range': `bytes */${body.length}` }).end()
    else res.writeHead(206, { ...known, 'Content-Range': `bytes ${from}-${Number(from) + part.length - 1}/${body.length}` }).end(part)
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise((resolve) => server.close(() => resolve())) }
}
