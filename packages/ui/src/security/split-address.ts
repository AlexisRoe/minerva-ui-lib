import { shorten, shortenDomain } from './characters.ts'
import { analyseEmailAddress } from './email-address.ts'
import { analyseUrl } from './url.ts'

/*
 * What CompareCard may show below an address. One rule keeps a split from hiding anything: it is shown
 * only if the parts, put together, look exactly like the whole address does in UntrustedEmailAddress
 * or UntrustedUrl. Nothing here finds out what a domain is, or judges (ADR 0026).
 */

/** How an address is read: an email address, or a web address. */
export type AddressKind = 'email' | 'url'

/** A run of a part, ready for `UntrustedText`. */
export interface AddressPiece {
  /** What to show. A look-alike letter in a domain is in its coded form already. */
  text: string
  /** How many characters to show. */
  maxLength: number
}

/** The pieces of each part, or the reason why there is no split. */
export type AddressSplit = { pieces: AddressPiece[][]; problem?: undefined } | { pieces?: undefined; problem: string }

const DIFFERENT = 'the address is shown in another form than it is written, and the parts would not match it'
const whole = (text: string): AddressPiece => ({ text, maxLength: text.length })

/** A border inside an emoji, or between a letter and its accent, would change what both parts show. */
function bordersAreClean(value: string, texts: readonly string[]): boolean {
  const borders = new Set<number>()
  let end = 0
  for (const text of texts) {
    borders.add(end)
    end += text.length
  }
  for (const { index } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)) borders.delete(index)
  return borders.size === 0
}

function splitEmailAddress(value: string, texts: readonly string[], maxLength: number): AddressSplit {
  const { local, domain } = analyseEmailAddress(value)
  if (shorten(local, maxLength).truncated) return { problem: 'the part before the @ is too long to show whole' }
  if (shortenDomain(domain).truncated) return { problem: 'the domain is too long to show whole' }
  let start = 0
  let joined = ''
  const pieces = texts.map((text) => {
    const at = Math.max(0, local.length - start)
    start += text.length
    const end = analyseEmailAddress(text.slice(at)).domain
    joined += end
    // Apart, so that right-to-left letters before the @ cannot move the domain.
    return [text.slice(0, at), end].filter((piece) => piece !== '').map(whole)
  })
  return joined === domain ? { pieces } : { problem: DIFFERENT }
}

function splitUrl(value: string, texts: readonly string[], maxLength: number): AddressSplit {
  const { parts } = analyseUrl(value)
  if (!parts) return { problem: 'the value is not a web address with a host' }
  if (shorten(parts.userinfo, maxLength).truncated || shortenDomain(parts.host).truncated)
    return { problem: 'the part before the path is too long to show whole' }
  const beforeRest = [parts.scheme && `${parts.scheme}//`, parts.userinfo && `${parts.userinfo}@`, parts.host, parts.port && `:${parts.port}`].join('')
  // Label by label, as the browser does for the host. Anywhere else the result differs, and there is no split.
  const shown = texts.map((text) => text.replace(/[^/.:?#@]+/g, (label) => (/\P{ASCII}/u.test(label) ? analyseEmailAddress(label).domain : label)))
  const joined = shown.join('')
  // The browser adds the slash after a host. Leaving it out hides nothing.
  if (joined !== beforeRest + parts.rest && !(parts.rest === '/' && joined === beforeRest)) return { problem: DIFFERENT }
  let start = 0
  const pieces = shown.map((text) => {
    // The host is never cut, and what follows it no earlier than UntrustedUrl does.
    const uncut = Math.max(0, beforeRest.length - start)
    start += text.length
    return [{ text, maxLength: uncut + maxLength }]
  })
  return { pieces }
}

/**
 * Checks that the parts are the whole address, and prepares them so that they show what it shows.
 * @param kind - how to read the address
 * @param value - the whole address as it arrived
 * @param texts - the text of each part, in order
 * @param maxLength - how many characters the whole address shows outside the domain
 */
export function splitAddress(kind: AddressKind, value: string, texts: readonly string[], maxLength: number): AddressSplit {
  if (texts.includes('')) return { problem: 'a part is empty' }
  if (texts.join('') !== value) return { problem: 'the parts together are not the whole address' }
  if (!bordersAreClean(value, texts)) return { problem: 'a part ends inside a character' }
  return kind === 'url' ? splitUrl(value, texts, maxLength) : splitEmailAddress(value, texts, maxLength)
}
