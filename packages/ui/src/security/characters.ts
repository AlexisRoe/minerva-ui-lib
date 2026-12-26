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
const VARIATION_SELECTOR = /^\p{Variation_Selector}$/u
/** Where an emoji of several characters may start: one with a joiner, a selector, a skin tone or a tag after it. */
const MAYBE_JOINED = /\p{Emoji}(?=[\u200D\uFE0F\p{Emoji_Modifier}\u{E0020}-\u{E007F}])/gu
/** The emoji that Unicode recommends for general use. The browser has the list (ADR 0055). */
const KNOWN_EMOJI = /\p{RGI_Emoji}/vy
/** Looking one up takes Safari about 0.02 ms, and an attacker decides how many there are. After these, all keep their markers. */
const MOST_LOOKUPS = 1000

/**
 * Splits a text into its characters. Only an emoji that Unicode recommends stays in one piece, with
 * the joiners and tag characters it is made of. A lone surrogate is its own piece.
 */
function piecesOf(text: string): string[] {
  const pieces: string[] = []
  let end = 0
  let lookups = 0
  for (const { index } of text.matchAll(MAYBE_JOINED)) {
    // Inside the emoji before it.
    if (index < end) continue
    if (lookups === MOST_LOOKUPS) break
    lookups += 1
    KNOWN_EMOJI.lastIndex = index
    const emoji = KNOWN_EMOJI.exec(text)?.[0]
    if (!emoji) continue
    for (const char of text.slice(end, index)) pieces.push(char)
    pieces.push(emoji)
    end = index + emoji.length
  }
  for (const char of text.slice(end)) pieces.push(char)
  return pieces
}

/**
 * Tells a character that readers cannot see from one they can. Returns the name of its marker, or
 * undefined for a visible one.
 * @param piece - one character, or a whole emoji as `piecesOf` returns it
 */
export function hiddenName(piece: string): HiddenName | undefined {
  const codePoint = piece.codePointAt(0)
  if (codePoint === undefined) return undefined
  // More than one code point: a known emoji, and the joiners in it belong there.
  if (piece.length > (codePoint > 0xffff ? 2 : 1)) return undefined
  const named = NAMED.get(codePoint)
  if (named) return named
  if (CONTROL.test(piece)) return 'control'
  if (FORMAT.test(piece)) return 'format'
  if (SURROGATE.test(piece)) return 'invalid'
  return undefined
}

/**
 * Finds the characters of a text that a reader would miss if they were left out without a word:
 * those with a marker, and variation selectors. `UntrustedText` passes the selectors on, because they
 * only change how the character before them is drawn. In an emoji they are part of it.
 * @param text - the text as it arrived
 */
export function hiddenCharacters(text: string): string[] {
  return piecesOf(text).filter((piece) => VARIATION_SELECTOR.test(piece) || hiddenName(piece) !== undefined)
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
  const tokens: TextToken[] = []
  let run = ''
  let runStart = 0
  let offset = 0
  for (const piece of piecesOf(text)) {
    const name = hiddenName(piece)
    if (name) {
      if (run) tokens.push({ kind: 'text', offset: runStart, value: run })
      tokens.push({ kind: 'hidden', offset, value: piece, name })
      run = ''
      runStart = offset + piece.length
    } else {
      run += piece
    }
    offset += piece.length
  }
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
