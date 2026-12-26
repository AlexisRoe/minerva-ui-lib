import { tokenize } from './characters.ts'

/*
 * What UntrustedEmailAddress shows about an address from an email: the part before @ as it arrived,
 * and the domain with every non-ASCII label in Punycode, as UntrustedUrl does for a host (ADR 0026).
 */

/** The parts of an email address, ready to show. */
export interface EmailAddressAnalysis {
  /** Everything up to and including the last @. Empty if there is none. */
  local: string
  /** Only ASCII and hidden characters, which the component replaces with markers. */
  domain: string
  /** Whether the domain has a label in its coded form. */
  punycode: boolean
}

const NON_ASCII = /\P{ASCII}/u

/** `U+0430`, for a letter no domain may contain: nothing non-ASCII gets through as itself. */
const escaped = (text: string): string => text.replace(/\P{ASCII}/gu, (char) => `[U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}]`)

/** One visible run of a label. The platform's URL parser encodes it, as for a link. */
function encode(run: string): string {
  if (!NON_ASCII.test(run)) return run
  // The parser would read these as the end of the host, or decode them.
  if (/[\s/\\?#@:%[\]]/.test(run)) return escaped(run)
  try {
    // The extra label keeps a run of digits from being read as an IP address.
    return new URL(`http://${run}.a`).hostname.slice(0, -2)
  } catch {
    return escaped(run)
  }
}

/**
 * Finds the domain an email address really belongs to, in a form that a look-alike cannot imitate.
 * @param input - the address as it arrived, without a display name
 */
export function analyseEmailAddress(input: string): EmailAddressAnalysis {
  // The last @, or a character that looks like one.
  const at = Math.max(input.lastIndexOf('@'), input.lastIndexOf('\uFF20'), input.lastIndexOf('\uFE6B'))
  // Hidden characters stay, so that the component can mark them: the URL parser alone would drop them silently.
  const domain = input
    .slice(at + 1)
    .split('.')
    .map((label) =>
      // As an address: the parser would also drop a selector that is harmless in a text.
      tokenize(label, true)
        .map((token) => {
          if (token.kind === 'text') return encode(token.value)
          // An accent too many. Beside plain letters it would be the first one again, and be drawn.
          return /\p{M}/u.test(token.value) && token.name === 'invalid' ? escaped(token.value) : token.value
        })
        .join(''),
    )
    .join('.')
  return { local: input.slice(0, at + 1), domain, punycode: /(?:^|\.)xn--/i.test(domain) }
}
