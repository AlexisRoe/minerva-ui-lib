/*
 * Same-origin paths and Minerva's own link targets (spec 8.2, threat model TM3). The rules are the
 * spec's list and no more (threat model R7). They read the input the way a browser or a server
 * that decodes it might: every percent-decoded layer must pass too.
 */

/** Layers of percent-encoding inspected before an input is refused as too deep. */
const MAX_DECODE_DEPTH = 5

/* Control characters (spec 8.2). */
const CONTROL_CHAR = /\p{Cc}/u

const PROBE_ORIGIN = 'https://minerva.invalid'

/** One layer: rooted, not `//` or `/\`, no control characters. */
function isSafeLayer(layer: string): boolean {
  if (!layer.startsWith('/') || layer[1] === '/' || layer[1] === '\\') return false
  return !CONTROL_CHAR.test(layer)
}

/** Whether the browser resolves the input to this origin. */
function staysOnOrigin(input: string): boolean {
  try {
    return new URL(input, PROBE_ORIGIN).origin === PROBE_ORIGIN
  } catch {
    return false
  }
}

/**
 * Whether the input is a path on this origin that is safe to navigate to.
 * @param input - the target, from any source. Anything but a string is unsafe
 */
export function isSafePath(input: unknown): input is string {
  if (typeof input !== 'string' || input.length === 0) return false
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
 * untrusted input. Returns `input` if it is a path on this origin, otherwise `fallback`, so nobody
 * is sent to a foreign site.
 *
 * Throws if `fallback` itself is not a safe path, because that is a mistake in the app.
 *
 * @param input - the wanted target, exactly as it arrived. Refused are absolute URLs, `//host` and
 * `/\host`, encoded variants such as `/%2F%2Fhost`, and control characters
 * @param fallback - a fixed path of your app, such as `/`
 *
 * @example
 * navigate(safeRedirectPath(searchParams.get('next'), '/'))
 */
export function safeRedirectPath(input: unknown, fallback: string): string {
  if (!isSafePath(fallback)) throw new TypeError(`safeRedirectPath: the fallback "${String(fallback)}" is not a same-origin path such as "/".`)
  return isSafePath(input) ? input : fallback
}

/** A target that passed the check, and what the link needs to know about it. */
export type LinkTarget =
  | {
      /** A path on this origin, or an email address. */
      kind: 'path' | 'mailto'
      /** The target, unchanged. */
      href: string
      /** Never: neither opens another site. */
      external: false
    }
  | {
      /** A web address. */
      kind: 'https'
      /** The target, unchanged. */
      href: string
      /** Whether it leads to another origin than the app's own. */
      external: boolean
    }

/**
 * Decides whether a target may become a link: a same-origin path, a `mailto:` address, or an
 * `https:` URL. Undefined for anything else.
 * @param href - the target, which may come from a bad API response
 * @param origin - the app's own, to tell external links apart. Without one, every `https:` link
 * counts as external
 */
export function checkLinkTarget(href: unknown, origin: string | undefined): LinkTarget | undefined {
  if (typeof href !== 'string' || href.length === 0) return undefined
  if (href.startsWith('/')) return isSafePath(href) ? { kind: 'path', href, external: false } : undefined
  // The parser reads the scheme as a browser would, so `JAVASCRIPT:` and `java\tscript:` are refused too.
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return undefined
  }
  if (url.protocol === 'mailto:') return { kind: 'mailto', href, external: false }
  if (url.protocol !== 'https:' || !url.hostname) return undefined
  return { kind: 'https', href, external: url.origin !== origin }
}
