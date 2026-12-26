/*
 * `fromBlob` and `fromUrl`, which get the bytes for HexView. `fromUrl` talks to a real server here
 * (byte-server.ts), because the browser does half of the work: redirects, caching, hanging up.
 * Which addresses it accepts is in src/security/byte-sources.test.ts.
 */
import { type ByteSource, fromBlob, fromUrl, HexView } from 'minerva-ui-lib/security'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import type { Asked } from './byte-server.ts'
import { render, testI18n } from './render.tsx'

const MB = 1024 ** 2
const GB = 1024 ** 3

/** An address of the test server, and what the server says about the requests to it. */
function server(answer: Record<string, string | number>): { url: string; log: () => Promise<Asked[]> } {
  const id = crypto.randomUUID()
  const query = new URLSearchParams({ id, ...Object.fromEntries(Object.entries(answer).map(([name, value]) => [name, String(value)])) })
  return { url: `/bytes?${query}`, log: async () => (await fetch(`/bytes/log?id=${id}`)).json() }
}
const never = (): AbortSignal => new AbortController().signal
const read = (source: ByteSource, offset = 0, length = 256): Promise<Uint8Array> => source.read(offset, length, never())
/** The error of a request that has to fail. */
const errorOf = async (request: Promise<unknown>): Promise<Error & { status?: number }> => {
  const failed = await request.then(
    () => undefined,
    (error: unknown) => error,
  )
  if (!(failed instanceof Error)) throw new Error('The request did not fail.')
  return failed
}
const show = (source: ByteSource): void => {
  render(
    <I18nextProvider i18n={testI18n()}>
      <HexView fileName="invoice.pdf" source={source} />
    </I18nextProvider>,
  )
}
const first = (): [number, string] => {
  const cell = document.querySelector<HTMLElement>('td[data-offset]')
  return [Number(cell?.dataset.offset), cell?.textContent ?? '']
}

/*
 * The shipped test setup refuses every request, and a test that expects some has to replace `fetch`.
 * This puts the browser's own back, from a new window of the same app, for the test server only.
 */
const frame = document.createElement('iframe')
document.body.append(frame)
const browserFetch = (frame.contentWindow as Window & typeof globalThis).fetch
const refuseRequest = globalThis.fetch

const consoles = (['log', 'info', 'warn', 'error', 'debug'] as const).map((name) => [name, vi.fn()] as const)
beforeEach(() => {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const { origin, pathname } = new URL(String(input), window.location.href)
    return (origin === window.location.origin && pathname.startsWith('/bytes') ? browserFetch : refuseRequest)(input, init)
  })
  for (const [name, spy] of consoles) vi.spyOn(console, name).mockImplementation(spy)
})
afterEach(() => {
  const said = consoles.flatMap(([, spy]) => spy.mock.calls.flat().map(String))
  for (const [, spy] of consoles) spy.mockClear()
  vi.restoreAllMocks()
  // An address can say which file somebody looks at.
  expect(said.filter((text) => text.includes('/bytes'))).toEqual([])
})

describe('fromUrl', () => {
  it('asks for one part, past the cache, and gives its bytes', async () => {
    const { url, log } = server({ file: 1000 })
    const source = fromUrl(url)
    expect(source.size).toBeUndefined()
    expect(await read(source, 256)).toEqual(new Uint8Array(256).fill(1))
    // `no-store` sends this header along.
    expect(await log()).toEqual([{ method: 'GET', range: 'bytes=256-511', cacheControl: 'no-cache', sent: 256, cut: false }])
  })

  it('takes the full address of the app as well', async () => {
    const { url } = server({ file: 1000 })
    expect(await read(fromUrl(new URL(url, window.location.href).href))).toHaveLength(256)
  })

  it('keeps nothing in the browser', async () => {
    const { url, log } = server({ file: 1000 })
    const source = fromUrl(url)
    await read(source)
    await read(source)
    expect(await log()).toHaveLength(2)
    expect([window.localStorage.length, window.sessionStorage.length, await caches.keys()]).toEqual([0, 0, []])
  })

  it('gives fewer bytes only at the end of the file', async () => {
    const source = fromUrl(server({ file: 300 }).url)
    expect(await read(source, 256)).toEqual(new Uint8Array(44).fill(1))
  })

  it('gives none after the end and for an empty file', async () => {
    expect(await read(fromUrl(server({ file: 512 }).url), 512)).toHaveLength(0)
    expect(await read(fromUrl(server({ file: 0 }).url))).toHaveLength(0)
    // Some servers answer so for an empty file, whatever part is asked for.
    expect(await read(fromUrl(server({ status: 200, length: 0 }).url))).toHaveLength(0)
  })

  it('hangs up on a server that sends the whole file', async () => {
    const { url, log } = server({ status: 200, after: 'more' })
    const error = await errorOf(read(fromUrl(url)))
    expect(error).toMatchObject({ message: expect.stringContaining('whole file'), status: 200 })
    await expect.poll(async () => (await log())[0]?.cut).toBe(true)
    // What fits into the buffers on the way, and not more.
    expect((await log())[0]?.sent).toBeLessThan(20 * MB)
  })

  it.each([
    ['to the same app', '/bytes?id=target'],
    ['to another host', 'https://evil.example/bytes'],
  ])('follows no redirect %s', async (_name, location) => {
    for (const status of [301, 302, 303, 307, 308]) {
      const { url, log } = server({ status, location })
      expect((await errorOf(read(fromUrl(url)))).message).toContain('or a redirect')
      expect(await log()).toHaveLength(1)
    }
    expect(await (await fetch('/bytes/log?id=target')).json()).toEqual([])
  })

  it.each([401, 403, 404, 429, 500, 503])('fails on %i, and says so to the app', async (status) => {
    const { url } = server({ status, body: 20 })
    const error = await errorOf(read(fromUrl(url)))
    expect(error.status).toBe(status)
    expect(`${error.message} ${error.stack} ${String(error.cause)}`).not.toContain(url)
  })

  const good = { status: 206, range: 'bytes 0-255/1000', body: 256 }
  const [other, tooFew, tooMany] = ['another part than the one asked for', 'fewer bytes than it said', 'more bytes than it said']
  it.each<[string, Record<string, string | number>, string]>([
    ['no range', { status: 206, body: 256 }, other],
    ['another start', { ...good, range: 'bytes 256-511/1000' }, other],
    ['a longer range', { ...good, range: 'bytes 0-511/1000', body: 512 }, other],
    ['a shorter range, though the file goes on', { ...good, range: 'bytes 0-99/1000', body: 100 }, other],
    ['a range beyond the file', { ...good, range: 'bytes 0-255/100' }, other],
    ['a range without the size of the file', { ...good, range: 'bytes 0-255/*' }, other],
    ['a size that is no exact number', { ...good, range: 'bytes 0-255/99999999999999999999' }, other],
    ['another unit', { ...good, range: 'pages 0-255/1000' }, other],
    ['a range that is no range', { ...good, range: 'bytes 0x0-255/1000' }, other],
    ['fewer bytes than its range', { ...good, body: 100 }, tooFew],
    ['no bytes', { ...good, body: 0 }, tooFew],
    ['more bytes than its range', { ...good, body: 257 }, tooMany],
    ['several parts', { ...good, type: 'multipart/byteranges; boundary=x' }, 'several parts'],
    ['bytes in a coding the browser does not know', { ...good, encoding: 'x-other' }, 'compressed'],
    ['bytes with another status', { ...good, status: 203 }, 'gave no bytes'],
    ['an answer without content', { status: 204 }, 'gave no bytes'],
  ])('refuses %s', async (_name, answer, reason) => {
    const { url } = server(answer)
    const error = await errorOf(read(fromUrl(url)))
    expect(error).toMatchObject({ message: expect.stringContaining(reason), status: answer.status })
    expect(error.message).not.toContain(url)
  })

  it('refuses compressed bytes', async () => {
    // Chromium refuses them itself, because it asks for none with a part. WebKit gives them to the page.
    expect((await errorOf(read(fromUrl(server({ ...good, encoding: 'gzip' }).url)))).message).toMatch(/compressed|no answer/)
  })

  it.each<[string, string | undefined]>([
    ['without the size of the file', undefined],
    ['although the file goes on there', 'bytes */1000'],
    ['with a range', 'bytes 0-255/1000'],
  ])('refuses a 416 %s', async (_name, range) => {
    expect(await errorOf(read(fromUrl(server({ status: 416, ...(range && { range }) }).url)))).toMatchObject({ status: 416 })
  })

  it('refuses an empty answer for a place inside the file', async () => {
    expect((await errorOf(read(fromUrl(server({ status: 200, length: 0 }).url), 256))).message).toContain('whole file')
    expect((await errorOf(read(fromUrl(server({ status: 200, length: 0 }).url, 1000)))).message).toContain('another size')
  })

  it('hangs up when more arrives than was asked for', async () => {
    const { url, log } = server({ ...good, after: 'more' })
    expect((await errorOf(read(fromUrl(url)))).message).toContain(tooMany)
    await expect.poll(async () => (await log())[0]?.cut).toBe(true)
    expect((await log())[0]?.sent).toBeLessThan(20 * MB)
  })

  it('fails when the connection breaks', async () => {
    expect((await errorOf(read(fromUrl(server({ ...good, body: 100, after: 'cut' }).url)))).message).toContain('broke off')
  })

  it('never mixes two versions of a file', async () => {
    const source = fromUrl(server({ file: '1000,1001' }).url)
    await read(source)
    expect((await errorOf(read(source, 256))).message).toContain('size')
    // Nor one whose size is not the one the app was told.
    expect((await errorOf(read(fromUrl(server({ file: 1000 }).url, 900)))).message).toContain('size')
    expect((await errorOf(read(fromUrl(server({ file: 512 }).url, 900), 512))).message).toContain('size')
  })

  it('hangs up when nobody waits any more', async () => {
    const { url, log } = server({ ...good, body: 100, after: 'nothing' })
    const request = new AbortController()
    const answer = errorOf(fromUrl(url).read(0, 256, request.signal))
    await expect.poll(log).toHaveLength(1)
    request.abort()
    expect((await answer).name).toBe('AbortError')
    await expect.poll(async () => (await log())[0]?.cut).toBe(true)
  })

  it('asks for nothing when it is cancelled already', async () => {
    const { url, log } = server({ file: 1000 })
    expect((await errorOf(fromUrl(url).read(0, 256, AbortSignal.abort()))).name).toBe('AbortError')
    expect(await log()).toEqual([])
  })

  it('gives up on an answer that never ends', async () => {
    const clock = new AbortController()
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(clock.signal)
    const { url, log } = server({ ...good, after: 'nothing' })
    const answer = errorOf(read(fromUrl(url)))
    await expect.poll(log).toHaveLength(1)
    expect(timeout).toHaveBeenCalledWith(30_000)
    clock.abort(new DOMException('signal timed out', 'TimeoutError'))
    expect((await answer).message).toContain('broke off')
    await expect.poll(async () => (await log())[0]?.cut).toBe(true)
  })
})

describe('fromUrl in HexView', () => {
  it('leads through a file of known size', async () => {
    const { url, log } = server({ file: 600 })
    show(fromUrl(url, 600))
    await expect.poll(first).toEqual([0, '00'])
    await expect.element(page.getByText('600 bytes, bytes 0 to 255 shown')).toBeVisible()
    await userEvent.click(page.getByRole('button', { name: 'Go to next page' }))
    await expect.poll(first).toEqual([256, '01'])
    await userEvent.click(page.getByRole('button', { name: 'Go to next page' }))
    await expect.poll(first).toEqual([512, '02'])
    expect((await log()).map(({ range }) => range)).toEqual(['bytes=0-255', 'bytes=256-511', 'bytes=512-599'])
  })

  it('finds the end of a file whose size nobody knows, also between two pages', async () => {
    show(fromUrl(server({ file: 512 }).url))
    const next = page.getByRole('button', { name: 'Go to next page' })
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.click(next)
    await expect.poll(first).toEqual([256, '01'])
    await userEvent.click(next)
    await expect.element(page.getByText('512 bytes, bytes 256 to 511 shown')).toBeVisible()
    await expect.element(next).toHaveAttribute('aria-disabled', 'true')
  })

  it('shows that a file is empty', async () => {
    show(fromUrl(server({ file: 0 }).url))
    await expect.element(page.getByText('This file is empty.')).toBeVisible()
  })

  it('shows a refused answer as an error, without the address', async () => {
    show(fromUrl(server({ status: 200, after: 'more' }).url))
    await expect.element(page.getByRole('button', { name: 'Try again' })).toBeVisible()
    expect(document.querySelector('[data-slot="hex-view"]')?.textContent).toContain('These bytes could not be loaded.')
    expect(document.body.innerHTML).not.toContain('/bytes')
  })
})

describe('fromBlob', () => {
  it('reads only the page in view of a file that does not fit in memory', async () => {
    const [slice, whole] = [vi.spyOn(Blob.prototype, 'slice'), vi.spyOn(Blob.prototype, 'arrayBuffer')]
    // 96 GB, made of the same 64 MB again and again. No tab has that much memory.
    const part = new Blob([new Uint8Array(64 * MB)])
    const large = new Blob([...new Array<Blob>(16 * 96).fill(part), new Uint8Array(256).fill(0xab)])
    expect(large.size).toBe(96 * GB + 256)
    show(fromBlob(large))
    await expect.poll(first).toEqual([0, '00'])
    await userEvent.fill(page.getByRole('textbox', { name: 'Go to offset' }), String(96 * GB))
    await userEvent.keyboard('{Enter}')
    await expect.poll(first).toEqual([96 * GB, 'AB'])
    expect(slice.mock.calls).toEqual([
      [0, 256],
      [96 * GB, 96 * GB + 256],
    ])
    expect(whole.mock.contexts.map((blob) => (blob as Blob).size)).toEqual([256, 256])
  })

  it('gives the bytes of a file, and its size', async () => {
    const source = fromBlob(new File(['%PDF-1.7'], 'invoice.pdf'))
    expect(source.size).toBe(8)
    expect(await read(source, 5, 3)).toEqual(new TextEncoder().encode('1.7'))
  })

  it('gives nothing when it is cancelled', async () => {
    expect((await errorOf(fromBlob(new Blob(['MZ'])).read(0, 2, AbortSignal.abort()))).name).toBe('AbortError')
  })
})
