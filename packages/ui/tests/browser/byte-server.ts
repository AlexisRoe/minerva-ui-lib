/*
 * A small real server for tests/browser/byte-sources.test.tsx, at the address of the test page
 * itself, because `fromUrl` accepts no other. The address of a request says how the server behaves,
 * so that each test shows the answer it is about:
 *
 *   /bytes?id=…&file=1000           a server that does it right, for a file of 1,000 bytes
 *   /bytes?id=…&status=206&range=…  an answer with exactly this status and these headers
 *   …&after=more                    then zeros for ever; `nothing`: no end; `cut`: the connection breaks
 *   /bytes/log?id=…                 what the server was asked under this id, and what it sent
 *
 * Byte n of every file has the value of its page: 0 for the first 256, then 1 and so on.
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import { gzipSync } from 'node:zlib'
import type { Plugin } from 'vite'

/** One request, as the server saw it. */
export interface Asked {
  method: string
  range: string | null
  cacheControl: string | null
  /** Bytes of content handed to the connection. */
  sent: number
  /** Whether the browser closed the connection before the answer was complete. */
  cut: boolean
}

const CHUNK = 65_536
const log = new Map<string, Asked[]>()

const content = (start: number, length: number): Uint8Array => Uint8Array.from({ length }, (_, index) => Math.floor((start + index) / 256))

/** Sends zeros until the browser hangs up. Waits for the connection, as a real server does. */
function sendForever(response: ServerResponse, asked: Asked): void {
  const more = (): void => {
    while (!response.destroyed) {
      asked.sent += CHUNK
      if (!response.write(new Uint8Array(CHUNK))) {
        response.once('drain', more)
        return
      }
    }
  }
  more()
}

function answer(request: IncomingMessage, response: ServerResponse, query: URLSearchParams): void {
  const id = query.get('id') ?? ''
  const before = log.get(id) ?? []
  const asked: Asked = {
    method: request.method ?? '',
    range: request.headers.range ?? null,
    cacheControl: request.headers['cache-control'] ?? null,
    sent: 0,
    cut: false,
  }
  log.set(id, [...before, asked])
  response.on('close', () => {
    asked.cut = !response.writableFinished
  })
  const send = (status: number, headers: Record<string, string>, body: Uint8Array): void => {
    asked.sent = body.length
    response.writeHead(status, { 'Content-Type': 'application/octet-stream', ...headers })
    if (query.get('after') === 'nothing') response.write(body)
    else if (query.get('after') === 'more') {
      response.write(body)
      sendForever(response, asked)
    } else if (query.get('after') === 'cut') response.write(body, () => response.destroy())
    else response.end(body)
  }

  // Several sizes, one for each request: the file changes meanwhile.
  const sizes = query.get('file')?.split(',').map(Number)
  if (sizes) {
    const size = sizes[Math.min(before.length, sizes.length - 1)] ?? 0
    const [, from = '', to = ''] = /^bytes=(\d+)-(\d+)$/.exec(asked.range ?? '') ?? []
    const last = Math.min(Number(to), size - 1)
    if (!from) send(200, {}, content(0, size))
    else if (Number(from) >= size) send(416, { 'Content-Range': `bytes */${size}` }, new Uint8Array())
    else send(206, { 'Content-Range': `bytes ${from}-${last}/${size}` }, content(Number(from), last - Number(from) + 1))
    return
  }

  const headers: Record<string, string> = {}
  for (const [name, header] of [
    ['range', 'Content-Range'],
    ['type', 'Content-Type'],
    ['encoding', 'Content-Encoding'],
    ['length', 'Content-Length'],
    ['location', 'Location'],
  ] as const) {
    const value = query.get(name)
    if (value !== null) headers[header] = value
  }
  const body = content(0, Number(query.get('body') ?? 0))
  send(Number(query.get('status')), headers, query.get('encoding') === 'gzip' ? gzipSync(body) : body)
}

/** Adds the server to the one that Vitest starts for the test page. */
export const byteServer = (): Plugin => ({
  name: 'byte-server',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const { pathname, searchParams } = new URL(request.url ?? '/', 'http://localhost')
      if (pathname === '/bytes') return answer(request, response, searchParams)
      if (pathname !== '/bytes/log') return next()
      response.writeHead(200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(log.get(searchParams.get('id') ?? '') ?? []))
    })
  },
})
