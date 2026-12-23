import { decodePunycode } from './punycode.ts'

/*
 * What UntrustedUrl shows about an address from an email (spec 8.2, ADR 0018): the host the
 * browser would really visit, whether a label mixes alphabets, and a defanged copy. Parsing uses
 * the platform's URL parser, so the host shown is the one a browser would resolve, after
 * backslashes, case, dot segments and numeric IP forms are normalised.
 */

/** Schemes whose host the URL parser normalises and encodes as Punycode. */
const HOST_SCHEMES: ReadonlySet<string> = /* @__PURE__ */ new Set(['http:', 'https:', 'ws:', 'wss:', 'ftp:'])

/** `example.com/path`, written without a scheme, as emails often do. */
const BARE_HOST = /^[^\s/\\:?#@]+\.[^\s/\\:?#@]+(?:[/?#:]|$)/u

/**
 * Scripts with an ISO 15924 code, so their names come from `Intl.DisplayNames` in the reader's
 * language. A letter in none of them counts as `Zzzz` (unknown). Common and Inherited
 * characters, such as digits, hyphens and combining marks, belong to no script and are skipped.
 */
const SCRIPT_CODES = [
  'Latn',
  'Grek',
  'Cyrl',
  'Armn',
  'Hebr',
  'Arab',
  'Syrc',
  'Thaa',
  'Deva',
  'Beng',
  'Guru',
  'Gujr',
  'Orya',
  'Taml',
  'Telu',
  'Knda',
  'Mlym',
  'Sinh',
  'Thai',
  'Laoo',
  'Tibt',
  'Mymr',
  'Geor',
  'Hang',
  'Ethi',
  'Cher',
  'Khmr',
  'Mong',
  'Hira',
  'Kana',
  'Bopo',
  'Hani',
] as const

let scriptPatterns: ReadonlyArray<readonly [string, RegExp]> | undefined
const NO_SCRIPT = /[\p{Script=Zyyy}\p{Script=Zinh}]/u

function scriptOf(char: string): string | undefined {
  if (NO_SCRIPT.test(char)) return undefined
  scriptPatterns ??= SCRIPT_CODES.map((code) => [code, new RegExp(`\\p{Script=${code}}`, 'u')] as const)
  for (const [code, pattern] of scriptPatterns) if (pattern.test(char)) return code
  return 'Zzzz'
}

/** The scripts in a piece of text, in order of first use, as ISO 15924 codes. */
export function scriptsOf(text: string): string[] {
  const found: string[] = []
  for (const char of text) {
    const script = scriptOf(char)
    if (script && !found.includes(script)) found.push(script)
  }
  return found
}

/**
 * Japanese, Chinese and Korean names combine Han with their own scripts by design, as Unicode's
 * "highly restrictive" profile (UTS 39) allows. Every other combination counts as mixed,
 * Latin with Han included.
 */
const CJK_SETS: ReadonlyArray<readonly string[]> = [
  ['Hani', 'Hira', 'Kana'],
  ['Hani', 'Hang'],
  ['Hani', 'Bopo'],
]

/** Whether these scripts, found in one host label, count as a mix (ADR 0018). */
export function isMixedScript(scripts: readonly string[]): boolean {
  if (scripts.length < 2) return false
  return !CJK_SETS.some((allowed) => scripts.every((s) => allowed.includes(s)))
}

export interface MixedLabel {
  /** The label as the URL parser wrote it: Punycode for a non-ASCII label. */
  label: string
  /** The label's letters, decoded from Punycode. */
  unicode: string
  /** ISO 15924 codes, in order of first use. */
  scripts: string[]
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
  /** Host labels that mix scripts. */
  mixedLabels: MixedLabel[]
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
    if (!BARE_HOST.test(input)) return undefined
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

/** Splits an address into the parts UntrustedUrl shows, and checks its host (spec 8.2). */
export function analyseUrl(input: string): UrlAnalysis {
  const parsed = parse(input.trim())
  if (!parsed) return { parts: undefined, mixedLabels: [], punycode: false, defanged: undefined }

  const { url, hadScheme } = parsed
  const userinfo = url.password ? `${url.username}:${url.password}` : url.username
  const parts: UrlParts = {
    scheme: hadScheme ? url.protocol : '',
    userinfo,
    host: url.hostname,
    port: url.port,
    rest: hadScheme || url.pathname !== '/' || url.search || url.hash ? `${url.pathname}${url.search}${url.hash}` : '',
  }

  const mixedLabels: MixedLabel[] = []
  let punycode = false
  for (const label of url.hostname.split('.')) {
    const encoded = label.toLowerCase().startsWith('xn--')
    if (encoded) punycode = true
    const unicode = encoded ? (decodePunycode(label.slice(4)) ?? label) : label
    const scripts = scriptsOf(unicode)
    if (isMixedScript(scripts)) mixedLabels.push({ label, unicode, scripts })
  }

  const defanged = [
    parts.scheme ? `${defangScheme(parts.scheme)}//` : '',
    userinfo ? `${userinfo}[@]` : '',
    parts.host.replaceAll('.', '[.]'),
    parts.port ? `:${parts.port}` : '',
    parts.rest,
  ].join('')

  return { parts, mixedLabels, punycode, defanged }
}
