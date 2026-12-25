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
const VARIATION_SELECTOR = /\p{Variation_Selector}/u

/**
 * Tells a character that readers cannot see from one they can. Returns the name of its marker, or
 * undefined for a visible one.
 * @param char - the character to look at
 * @param previous - the one before it, because some hidden characters are part of an emoji
 * @param next - the one after it, for the same reason
 */
export function hiddenName(char: string, previous: string | undefined, next: string | undefined): HiddenName | undefined {
  const codePoint = char.codePointAt(0)
  if (codePoint === undefined) return undefined
  // A zero-width joiner between two pictographs is part of an emoji (👩‍💻) and stays as it is.
  if (codePoint === 0x200d && previous && next && PICTOGRAPH.test(previous) && PICTOGRAPH.test(next)) return undefined
  const named = NAMED.get(codePoint)
  if (named) return named
  if (CONTROL.test(char)) return 'control'
  if (FORMAT.test(char)) return 'format'
  if (SURROGATE.test(char)) return 'invalid'
  return undefined
}

/**
 * Finds the characters of a text that a reader would miss if they were left out without a word:
 * those with a marker, and variation selectors. `UntrustedText` passes the selectors on, because they
 * only change how the character before them is drawn. After an emoji they are part of it.
 * @param text - the text as it arrived
 */
export function hiddenCharacters(text: string): string[] {
  return Array.from(text).filter((char, index, chars) => {
    const previous = chars[index - 1]
    if (VARIATION_SELECTOR.test(char)) return !(previous && PICTOGRAPH.test(previous))
    return hiddenName(char, previous, chars[index + 1]) !== undefined
  })
}

/**
 * What a marker shows in place of a hidden character, such as `U+202E`.
 * @param char - the hidden character
 */
export function codePointLabel(char: string): string {
  const codePoint = char.codePointAt(0) ?? 0
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`
}

/** A piece of a text: a run of visible characters, or one hidden character. */
export type TextToken =
  | {
      /** Visible characters, to show as they are. */
      kind: 'text'
      /** Where the piece starts in the text. */
      offset: number
      /** The characters. */
      value: string
    }
  | {
      /** A character nobody can see, to show as a marker. */
      kind: 'hidden'
      /** Where the piece starts in the text. */
      offset: number
      /** The hidden character. Never render it. */
      value: string
      /** Which one it is, for the words of the marker. */
      name: HiddenName
    }

/**
 * Splits a hostile text into visible runs and hidden characters, so that each hidden one can be shown
 * as a marker.
 * @param text - the text as it arrived
 */
export function tokenize(text: string): TextToken[] {
  // By code point, so a lone surrogate becomes its own token instead of breaking the one beside it.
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

/** A text cut to a length, with the numbers for the note that says so. */
export interface Shortened {
  /** The kept start of the text, never cut inside a character a reader sees as one. */
  text: string
  /** How many characters the whole text has, as a reader counts them. */
  total: number
  /** How many of them are kept. */
  shown: number
  /** Whether anything was cut. */
  truncated: boolean
}

/**
 * Cuts a long text, so that a hostile one cannot push the rest of the page away.
 * @param text - the text as it arrived
 * @param maxLength - how many characters to keep, counted as a reader would: an emoji is one
 */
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
