import type { ByteSource } from './hex-view.tsx'
import { isSafePath } from './paths.ts'

/*
 * Where HexView gets its bytes (docs/specs/0004-hex-view.md, part 3; threat model TM20). The address
 * may come from an API and the answer from a wrongly set up server, so both are checked. No error
 * names the address, and none carries the browser's own error as its cause, which could.
 */

/** A page has 1,024 bytes at most, so an answer that takes this long is broken. In milliseconds. */
const TIME_LIMIT = 30_000

/** An error the app can tell apart by `status`, as in docs/guides/server-state.md. */
const refusal = (reason: string, status?: number): Error => Object.assign(new Error(`fromUrl: ${reason} (docs/guides/security.md).`), { status })

/** The full address if it is one of this app, as the browser reads it. */
function ownAddress(url: unknown): string | undefined {
  const origin = globalThis.location?.origin
  // Two slashes after the scheme, so that nothing is left to guess: "https:host" is a path to some and a host to others.
  if (!origin || typeof url !== 'string' || !(isSafePath(url) || /^https?:\/\/\P{Cc}+$/iu.test(url))) return undefined
  try {
    const address = new URL(url, origin)
    return address.origin === origin && !address.username && !address.password ? address.href : undefined
  } catch {
    return undefined
  }
}

/** What an answer promises, before any of its content is read. */
interface Part {
  length: number
  /** The size of the whole file. */
  size: number
}

/** Checks status and headers against what was asked for, and throws if they don't fit. */
function partOf({ status, headers }: Response, offset: number, length: number): Part {
  const range = headers.get('Content-Range') ?? ''
  if (status === 416) {
    // Nothing at this place, because the file ends before it. A server may answer 416 for other reasons too.
    const size = Number(/^bytes \*\/(\d+)$/i.exec(range)?.[1] ?? Number.NaN)
    if (offset >= size) return { length: 0, size }
    throw refusal('the server refused the range, and did not say that the file ends before it', status)
  }
  if (status === 200) {
    // An empty file has no parts, so some servers answer with all of it.
    if (offset === 0 && headers.get('Content-Length') === '0') return { length: 0, size: 0 }
    throw refusal('the server sent the whole file in place of a part', status)
  }
  if (status !== 206) throw refusal('the server gave no bytes', status)
  // The bytes would be those of the compressed file, or of several parts with text between them.
  if (!/^(identity)?$/i.test(headers.get('Content-Encoding') ?? '')) throw refusal('the server compressed the bytes', status)
  if (/^multipart\//i.test(headers.get('Content-Type') ?? '')) throw refusal('the server sent several parts', status)

  const [first, last, size] = (/^bytes (\d+)-(\d+)\/(\d+)$/i.exec(range) ?? []).slice(1).map(Number)
  // Fewer bytes are right only at the end of the file. Elsewhere they would look like its end.
  if (size === undefined || !Number.isSafeInteger(size) || first !== offset || offset >= size || last !== Math.min(offset + length, size) - 1)
    throw refusal('the server sent another part than the one asked for', status)
  return { length: last - first + 1, size }
}

/** Reads content of exactly this length, and stops at the first byte too many. */
async function bytesOf({ body, status }: Response, length: number): Promise<Uint8Array> {
  const bytes = new Uint8Array(length)
  if (length === 0) return bytes
  const reader = body?.getReader()
  const more = async (): Promise<Uint8Array | undefined> => {
    const next = await reader?.read().catch(() => {
      throw refusal('the answer broke off', status)
    })
    return next?.value
  }
  let filled = 0
  for (let next = await more(); next; next = await more()) {
    if (filled + next.length > length) throw refusal('the server sent more bytes than it said', status)
    bytes.set(next, filled)
    filled += next.length
  }
  if (filled < length) throw refusal('the server sent fewer bytes than it said', status)
  return bytes
}

/**
 * Gets the bytes for `HexView` from your own backend, one part at a time and never the whole file. Your backend
 * decides who may read the file, and has to answer requests for a part of it.
 *
 * Throws if the address is not one of your app: another host or port, `//host`, or one with a name and password.
 * Make the source once for each file, with `useMemo` or outside the component.
 *
 * @param url - the address of the file in your app, such as `/api/attachments/42`. Use a number or an id in it, not
 * the name of the file
 * @param size - how many bytes the file has, if you know it. People then see the size, and a file of another size is
 * refused
 *
 * @example
 * const source = useMemo(() => fromUrl(`/api/attachments/${id}`, size), [id, size])
 */
export function fromUrl(url: string, size?: number): ByteSource {
  const address = ownAddress(url)
  if (!address) throw new TypeError('fromUrl: the address has to be one of your own app, such as "/api/attachments/42" (docs/components/hex-view.md).')
  let known = size
  return {
    size,
    read: async (offset, length, signal) => {
      signal.throwIfAborted()
      const hangUp = new AbortController()
      try {
        const response = await fetch(address, {
          headers: { Range: `bytes=${offset}-${offset + length - 1}` },
          mode: 'same-origin',
          redirect: 'error',
          cache: 'no-store',
          signal: AbortSignal.any([signal, hangUp.signal, AbortSignal.timeout(TIME_LIMIT)]),
        }).catch(() => {
          throw refusal('no answer from the server, or a redirect')
        })
        const part = partOf(response, offset, length)
        if (known !== undefined && part.size !== known) throw refusal('the file has another size than before', response.status)
        known = part.size
        return await bytesOf(response, part.length)
      } catch (error) {
        signal.throwIfAborted()
        throw error
      } finally {
        // Whatever is still on its way, such as the rest of a whole file, is not wanted.
        hangUp.abort()
      }
    },
  }
}

/**
 * Gets the bytes for `HexView` from a file on the device, such as one from `FileInput`. It reads only the part in
 * view, so the file may be larger than the memory. Nothing is sent anywhere.
 *
 * Make the source once for each file, with `useMemo` or outside the component.
 *
 * @param file - the file, or another `Blob`
 *
 * @example
 * const source = useMemo(() => fromBlob(file), [file])
 */
export function fromBlob(file: Blob): ByteSource {
  return {
    size: file.size,
    read: async (offset, length, signal) => {
      signal.throwIfAborted()
      const part = await file.slice(offset, offset + length).arrayBuffer()
      signal.throwIfAborted()
      return new Uint8Array(part)
    },
  }
}
