/*
 * What UntrustedUrl shows about an address from an email (spec 8.2): the host the browser would
 * really visit, whether it is in Punycode, and a defanged copy. Judging the address is the
 * backend's job (ADR 0026). Parsing uses
 * the platform's URL parser, so the host shown is the one a browser would resolve, after
 * backslashes, case, dot segments and numeric IP forms are normalised.
 */

/** Schemes whose host the URL parser normalises and encodes as Punycode. */
const HOST_SCHEMES: ReadonlySet<string> = /* @__PURE__ */ new Set(['http:', 'https:', 'ws:', 'wss:', 'ftp:'])

/**
 * Whether the text starts with a host written without a scheme, such as `example.com/path`, as
 * emails often do: up to the first `/`, `?`, `#` or `:`, no space, backslash or `@`, and a dot
 * with something on each side. Plain string checks, not one regular expression, so hostile
 * input cannot make it backtrack (CodeQL js/polynomial-redos).
 */
function isBareHost(input: string): boolean {
  const end = input.search(/[/?#:]/u)
  const host = end < 0 ? input : input.slice(0, end)
  const dot = host.indexOf('.')
  return dot > 0 && dot < host.length - 1 && !/[\s\\@]/u.test(host)
}

export interface UrlParts {
  /** `https:`, or empty when the address was written without one. */
  scheme: string
  /** Name and password before `@`, as the parser encoded them. Empty if there is none. */
  userinfo: string
  /** The real host, with non-ASCII labels in Punycode. */
  host: string
  port: string
  /** Path, query and fragment. */
  rest: string
}

export interface UrlAnalysis {
  /** Undefined when the text is not an address with a host, such as `javascript:alert(1)`. */
  parts: UrlParts | undefined
  /** Whether the host has a non-ASCII label, now shown in Punycode. */
  punycode: boolean
  /** `hxxps://example[.]com/path`: safe to paste into a ticket or chat. */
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

/** Splits an address into the parts UntrustedUrl shows (spec 8.2). */
export function analyseUrl(input: string): UrlAnalysis {
  const parsed = parse(input.trim())
  if (!parsed) return { parts: undefined, punycode: false, defanged: undefined }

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

  return { parts, punycode, defanged }
}
