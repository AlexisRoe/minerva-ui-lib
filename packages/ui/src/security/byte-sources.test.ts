import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fromUrl } from './index.ts'

/*
 * Which addresses `fromUrl` accepts. The address may come from an API, so it is hostile input. What
 * happens with the answer is in tests/browser/byte-sources.test.tsx, with a real server.
 */

const requested = vi.fn<(address: string, init: RequestInit) => Promise<Response>>()
beforeEach(() => {
  vi.stubGlobal('location', new URL('https://app.example:8443/reports/7'))
  vi.stubGlobal('fetch', requested.mockRejectedValue(new TypeError('Failed to fetch https://app.example:8443/secret')))
})
afterEach(() => {
  vi.unstubAllGlobals()
  requested.mockReset()
})

describe('the address', () => {
  it.each([
    ['/api/attachments/42', 'https://app.example:8443/api/attachments/42'],
    ['/api/attachments/42?part=1', 'https://app.example:8443/api/attachments/42?part=1'],
    ['https://app.example:8443/api/attachments/42', 'https://app.example:8443/api/attachments/42'],
    ['HTTPS://APP.example:8443/api', 'https://app.example:8443/api'],
  ])('may be %j', async (url, address) => {
    await expect(fromUrl(url).read(0, 256, new AbortController().signal)).rejects.toThrow()
    expect(requested).toHaveBeenCalledExactlyOnceWith(address, expect.objectContaining({ redirect: 'error', cache: 'no-store', mode: 'same-origin' }))
  })

  it.each([
    ['another host', 'https://evil.example/api'],
    ['another port', 'https://app.example/api'],
    ['another scheme', 'http://app.example:8443/api'],
    ['a host that only starts the same', 'https://app.example:8443.evil.example/api'],
    ['a name and password', 'https://admin:secret@app.example:8443/api'],
    ['a name', 'https://admin@app.example:8443/api'],
    ['the own host as a name', 'https://app.example:8443@evil.example/api'],
    ['no scheme', '//app.example:8443/api'],
    ['no scheme, another host', '//evil.example/api'],
    ['a slash and a backslash', '/\\evil.example/api'],
    ['two backslashes', '\\\\evil.example/api'],
    ['a scheme with backslashes', 'https:\\\\app.example:8443\\api'],
    ['a scheme without slashes', 'https:app.example:8443/api'],
    ['an encoded second slash', '/%2Fevil.example/api'],
    ['a tab before a second slash', '/\t/evil.example/api'],
    ['a line feed inside', 'https://app.example:8443/\napi'],
    ['a null character', '/api\u0000'],
    ['a space before it', ' https://app.example:8443/api'],
    ['a path without a slash', 'api/attachments/42'],
    ['a part of the page', '#top'],
    ['a script', 'javascript:alert(1)'],
    ['data', 'data:application/octet-stream,MZ'],
    ['a blob of the own app', 'blob:https://app.example:8443/2b1c'],
    ['a file', 'file:///etc/passwd'],
    ['nothing', ''],
  ])('may not have %s', (_name, url) => {
    expect(() => fromUrl(url)).toThrow(TypeError)
    expect(requested).not.toHaveBeenCalled()
  })

  it.each([undefined, null, 42, new URL('https://app.example:8443/api')])('may not be %j', (url) => {
    expect(() => fromUrl(url as string)).toThrow(TypeError)
  })

  it('is refused where there is no app', () => {
    vi.stubGlobal('location', undefined)
    expect(() => fromUrl('/api')).toThrow(TypeError)
  })

  it('is in no error', async () => {
    expect(() => fromUrl('https://evil.example/secret')).toThrow(expect.objectContaining({ message: expect.not.stringContaining('evil') }))
    const error = await fromUrl('/secret')
      .read(0, 256, new AbortController().signal)
      .catch((reason: unknown) => reason as Error)
    expect(`${error}`).toMatch(/^Error: fromUrl: /)
    expect(`${error} ${(error as Error).stack} ${String((error as Error).cause)}`).not.toContain('secret')
  })
})
