/*
 * Characters a reader cannot see, or that change how the text around them is drawn (spec 8.2,
 * threat model TM1). UntrustedText and UntrustedUrl replace each one with a labelled marker, so a
 * right-to-left override can't turn `invoice‮fdp.exe` into `invoiceexe.pdf` and a zero-width
 * space can't hide inside a look-alike name.
 */

/** Names with their own string in the `ui` namespace: `security.hidden.names.<name>`. */
export type HiddenName =
  | 'lre'
  | 'rle'
  | 'pdf'
  | 'lro'
  | 'rlo'
  | 'lri'
  | 'rli'
  | 'fsi'
  | 'pdi'
  | 'lrm'
  | 'rlm'
  | 'alm'
  | 'zwsp'
  | 'zwnj'
  | 'zwj'
  | 'wj'
  | 'bom'
  | 'softHyphen'
  | 'tab'
  | 'lineBreak'
  | 'carriageReturn'
  | 'lineSeparator'
  | 'paragraphSeparator'
  | 'control'
  | 'format'
  | 'blank'
  | 'invalid'

const NAMED: ReadonlyMap<number, HiddenName> = /* @__PURE__ */ new Map<number, HiddenName>([
  [0x202a, 'lre'],
  [0x202b, 'rle'],
  [0x202c, 'pdf'],
  [0x202d, 'lro'],
  [0x202e, 'rlo'],
  [0x2066, 'lri'],
  [0x2067, 'rli'],
  [0x2068, 'fsi'],
  [0x2069, 'pdi'],
  [0x200e, 'lrm'],
  [0x200f, 'rlm'],
  [0x061c, 'alm'],
  [0x200b, 'zwsp'],
  [0x200c, 'zwnj'],
  [0x200d, 'zwj'],
  [0x2060, 'wj'],
  [0xfeff, 'bom'],
  [0x00ad, 'softHyphen'],
  [0x0009, 'tab'],
  [0x000a, 'lineBreak'],
  [0x000d, 'carriageReturn'],
  [0x2028, 'lineSeparator'],
  [0x2029, 'paragraphSeparator'],
  // Letters and marks that draw nothing: Hangul fillers, the Braille blank, the combining
  // grapheme joiner, Khmer inherent vowels and the Mongolian vowel separator.
  [0x115f, 'blank'],
  [0x1160, 'blank'],
  [0x3164, 'blank'],
  [0xffa0, 'blank'],
  [0x2800, 'blank'],
  [0x034f, 'format'],
  [0x17b4, 'format'],
  [0x17b5, 'format'],
  [0x180e, 'format'],
])

const CONTROL = /\p{Cc}/u
const FORMAT = /\p{Cf}/u
const SURROGATE = /\p{Cs}/u
const PICTOGRAPH = /\p{Extended_Pictographic}/u

/**
 * The marker name for a hidden character, or undefined for a visible one. A zero-width joiner
 * between two pictographs is part of an emoji (👩‍💻) and stays as it is.
 */
export function hiddenName(char: string, previous: string | undefined, next: string | undefined): HiddenName | undefined {
  const codePoint = char.codePointAt(0)
  if (codePoint === undefined) return undefined
  if (codePoint === 0x200d && previous && next && PICTOGRAPH.test(previous) && PICTOGRAPH.test(next)) return undefined
  const named = NAMED.get(codePoint)
  if (named) return named
  if (CONTROL.test(char)) return 'control'
  if (FORMAT.test(char)) return 'format'
  if (SURROGATE.test(char)) return 'invalid'
  return undefined
}

/** `U+202E`: the visible part of a marker. */
export function codePointLabel(char: string): string {
  const codePoint = char.codePointAt(0) ?? 0
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`
}

export type TextToken = { kind: 'text'; offset: number; value: string } | { kind: 'hidden'; offset: number; value: string; name: HiddenName }

/**
 * Splits text into visible runs and hidden characters. Works on code points, so a lone surrogate
 * becomes its own token instead of breaking the one beside it.
 */
export function tokenize(text: string): TextToken[] {
  const chars = Array.from(text)
  const tokens: TextToken[] = []
  let run = ''
  let runStart = 0
  let offset = 0
  chars.forEach((char, index) => {
    const name = hiddenName(char, chars[index - 1], chars[index + 1])
    if (name) {
      if (run) tokens.push({ kind: 'text', offset: runStart, value: run })
      tokens.push({ kind: 'hidden', offset, value: char, name })
      run = ''
      runStart = offset + char.length
    } else {
      run += char
    }
    offset += char.length
  })
  if (run) tokens.push({ kind: 'text', offset: runStart, value: run })
  return tokens
}

let segmenter: Intl.Segmenter | undefined

export interface Shortened {
  /** The kept start of the text, never cut inside a character a reader sees as one. */
  text: string
  /** Characters as a reader counts them. */
  total: number
  shown: number
  truncated: boolean
}

/** Keeps the first `maxLength` characters, counted as a reader would (graphemes). */
export function shorten(text: string, maxLength: number): Shortened {
  const limit = Number.isFinite(maxLength) && maxLength > 0 ? Math.floor(maxLength) : 0
  let total = 0
  let end = 0
  segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const { segment, index } of segmenter.segment(text)) {
    total += 1
    if (total <= limit) end = index + segment.length
  }
  const truncated = total > limit
  return { text: truncated ? text.slice(0, end) : text, total, shown: truncated ? limit : total, truncated }
}
