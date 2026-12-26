/*
 * What UntrustedUrl shows about an address from an email (spec 8.2): the host the browser would
 * really visit, whether it is in Punycode, and a defanged copy. Judging the address is the
 * backend's job (ADR 0026). Parsing uses
 * the platform's URL parser, so the host shown is the one a browser would resolve, after
 * backslashes, case, dot segments and numeric IP forms are normalised.
 */
import { hiddenCharacters, tokenize } from './characters.ts'

/** Schemes whose host the URL parser normalises and encodes as Punycode. */
const HOST_SCHEMES: ReadonlySet<string> = /* @__PURE__ */ new Set(['http:', 'https:', 'ws:', 'wss:', 'ftp:'])

/**
 * Whether the text starts with a host written without a scheme, such as `example.com/path`, as
 * emails often do.
 */
function isBareHost(input: string): boolean {
  // Up to the first `/`, `?`, `#` or `:`, no space, backslash or `@`, and a dot with something on each
  // side. Plain string checks, not one regular expression, so hostile input cannot make it backtrack
  // (CodeQL js/polynomial-redos).
  const end = input.search(/[/?#:]/u)
  const host = end < 0 ? input : input.slice(0, end)
  const dot = host.indexOf('.')
  return dot > 0 && dot < host.length - 1 && !/[\s\\@]/u.test(host)
}

/** The parts of an address, each shown in its own way. */
export interface UrlParts {
  /** `https:`, or empty when the address was written without one. */
  scheme: string
  /** Name and password before `@`, as the parser encoded them. Empty if there is none. */
  userinfo: string
  /** The real host, with non-ASCII labels in Punycode. */
  host: string
  /** The port, without the colon. Empty if there is none, or if it is the usual one. */
  port: string
  /** Path, query and fragment. */
  rest: string
}

/** What there is to show about an address, and to copy. */
export interface UrlAnalysis {
  /** Undefined when the text is not an address with a host, such as `javascript:alert(1)`. */
  parts: UrlParts | undefined
  /** Whether the host has a non-ASCII label, now shown in Punycode. */
  punycode: boolean
  /** Whether the address held characters nobody sees that `parts` and `defanged` leave out. White space around it does not count. */
  hiddenLeftOut: boolean
  /** The address as `hxxps://example[.]com/path`, safe to paste into a ticket or chat. Undefined without `parts`. */
  defanged: string | undefined
}

function parse(input: string): { url: URL; hadScheme: boolean } | undefined {
  try {
    const url = new URL(input)
    if (HOST_SCHEMES.has(url.protocol) && url.hostname) return { url, hadScheme: true }
    return undefined
  } catch {
    if (!isBareHost(input)) return undefined
    try {
      const url = new URL(`http://${input}`)
      return url.hostname ? { url, hadScheme: false } : undefined
    } catch {
      return undefined
    }
  }
}

function defangScheme(scheme: string): string {
  return scheme.replace(/^http/i, 'hxxp').replace(/^ftp/i, 'fxp').replace(/^ws/i, 'wxs')
}

/** Whether a host means the same to the browser, such as `example.com` with and without a soft hyphen. */
function isSameHost(host: string, hostname: string): boolean {
  try {
    return new URL(`http://${host}`).hostname === hostname
  } catch {
    return false
  }
}

/** The only ones the URL parser drops from a host without a word. */
const DROPPED = /^\p{Default_Ignorable_Code_Point}$/u

/** Any hidden character in the form the URL parser gives it outside the host. */
const ENCODED = '%E2%80%8B'

/**
 * Whether the URL parser dropped a hidden character without a trace. What it keeps in a coded form,
 * such as `%E2%80%8B` in the path or a joiner in Punycode, is not left out.
 */
function leavesOutHidden(input: string, { url, hadScheme }: { url: URL; hadScheme: boolean }): boolean {
  // Around the address: `trim` takes U+FEFF for white space, and the parser drops control characters.
  const text = input.trim()
  const start = input.slice(0, input.length - input.trimStart().length)
  const end = input.slice(input.trimEnd().length)
  if (`${start}${end}`.includes('\uFEFF') || text.charAt(0) < ' ' || text.charAt(text.length - 1) < ' ') return true
  // Anywhere inside: the parser drops these three.
  if (/[\t\n\r]/.test(text)) return true
  if (hiddenCharacters(text).length === 0 && !text.includes('%')) return false

  const [, authority = '', rest = ''] = /^[\\/]*([^\\/?#]*)(.*)$/su.exec(hadScheme ? text.slice(text.indexOf(':') + 1) : text) ?? []
  // In the host: the parser reads encoded characters too. It refuses a broken encoding, so this one can be decoded.
  const host = decodeURIComponent(authority.slice(authority.lastIndexOf('@') + 1))
  if ([...new Set(hiddenCharacters(host))].some((char) => DROPPED.test(char) && isSameHost(host.replaceAll(char, ''), url.hostname))) return true
  // In the path: everything is kept, except in a folder that `..` takes back.
  const encoded = tokenize(rest, true)
    .map(({ kind, value }) => (kind === 'hidden' ? ENCODED : value))
    .join('')
  return encoded.split(ENCODED).length > new URL(`http://host${encoded}`).href.split(ENCODED).length
}

/**
 * Finds out where an address would really lead, for people who have to judge it.
 * @param input - the address as it arrived
 */
export function analyseUrl(input: string): UrlAnalysis {
  const parsed = parse(input.trim())
  if (!parsed) return { parts: undefined, punycode: false, hiddenLeftOut: false, defanged: undefined }

  const { url, hadScheme } = parsed
  const userinfo = url.password ? `${url.username}:${url.password}` : url.username
  const parts: UrlParts = {
    scheme: hadScheme ? url.protocol : '',
    userinfo,
    host: url.hostname,
    port: url.port,
    rest: hadScheme || url.pathname !== '/' || url.search || url.hash ? `${url.pathname}${url.search}${url.hash}` : '',
  }

  const punycode = url.hostname.split('.').some((label) => label.startsWith('xn--'))

  const defanged = [
    parts.scheme ? `${defangScheme(parts.scheme)}//` : '',
    userinfo ? `${userinfo}[@]` : '',
    parts.host.replaceAll('.', '[.]'),
    parts.port ? `:${parts.port}` : '',
    parts.rest,
  ].join('')

  return { parts, punycode, hiddenLeftOut: leavesOutHidden(input, parsed), defanged }
}
