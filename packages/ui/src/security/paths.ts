/*
 * Same-origin paths and Minerva's own link targets (spec 8.2, threat model TM3). Both checks
 * accept only what they can prove safe, and read the input the way a browser or a server that
 * decodes it might: every percent-decoded layer must pass too.
 */

/** Longer inputs are refused. No Minerva route comes close. */
export const MAX_PATH_LENGTH = 2048

/** Layers of percent-encoding inspected before an input is refused as too deep. */
const MAX_DECODE_DEPTH = 5

/** Control, invisible formatting, surrogate and line or paragraph separator characters. */
const UNSAFE_CHAR = /[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029]/u

const PROBE_ORIGIN = 'https://minerva.invalid'

/** One layer: rooted, not `//` or `/\`, no backslash in the path, no hidden characters. */
function isSafeLayer(layer: string): boolean {
  if (!layer.startsWith('/') || layer[1] === '/' || layer[1] === '\\') return false
  if (UNSAFE_CHAR.test(layer)) return false
  const path = layer.split(/[?#]/u, 1)[0] ?? ''
  return !path.includes('\\')
}

/**
 * Whether the input is a path on this origin, also after the browser resolves dot segments:
 * `/.//evil.example` resolves to `//evil.example`, which a later `location.href` would follow.
 */
function staysOnOrigin(input: string): boolean {
  try {
    const url = new URL(input, PROBE_ORIGIN)
    return url.origin === PROBE_ORIGIN && !url.pathname.startsWith('//')
  } catch {
    return false
  }
}

/** Whether the input is a same-origin path that is safe to navigate to. */
export function isSafePath(input: unknown): input is string {
  if (typeof input !== 'string' || input.length === 0 || input.length > MAX_PATH_LENGTH) return false
  let layer = input
  for (let depth = 0; depth <= MAX_DECODE_DEPTH; depth++) {
    if (!isSafeLayer(layer)) return false
    let decoded: string
    try {
      decoded = decodeURIComponent(layer)
    } catch {
      return false
    }
    if (decoded === layer) return staysOnOrigin(input)
    layer = decoded
  }
  return false
}

/**
 * The path to go to after sign-in or another redirect, taken from a query parameter or other
 * untrusted input. Returns `input` if it is a path on this origin, otherwise `fallback`. Rejects
 * `//host`, `/\host`, absolute URLs, encoded variants such as `/%2F%2Fhost`, and control,
 * invisible and bidirectional characters.
 *
 * Throws if `fallback` itself is not a safe path, because that is a mistake in the app.
 *
 * @example
 * navigate(safeRedirectPath(searchParams.get('next'), '/'))
 */
export function safeRedirectPath(input: unknown, fallback: string): string {
  if (!isSafePath(fallback)) throw new TypeError(`safeRedirectPath: the fallback "${String(fallback)}" is not a same-origin path such as "/".`)
  return isSafePath(input) ? input : fallback
}

export type LinkTarget = { kind: 'path' | 'mailto'; href: string; external: false } | { kind: 'https'; href: string; external: boolean }

/**
 * Checks a target for SafeLink: a same-origin path, a `mailto:` address, or an `https:` URL
 * without a name or password before the host. Anything else is undefined. `origin` is the app's
 * own, to tell external links apart; without one, every `https:` link counts as external.
 */
export function checkLinkTarget(href: unknown, origin: string | undefined): LinkTarget | undefined {
  if (typeof href !== 'string' || href.length === 0 || href.length > MAX_PATH_LENGTH) return undefined
  if (href.startsWith('/')) return isSafePath(href) ? { kind: 'path', href, external: false } : undefined
  if (UNSAFE_CHAR.test(href) || href.trim() !== href) return undefined
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return undefined
  }
  if (url.protocol === 'mailto:') return { kind: 'mailto', href, external: false }
  if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return undefined
  return { kind: 'https', href, external: url.origin !== origin }
}
