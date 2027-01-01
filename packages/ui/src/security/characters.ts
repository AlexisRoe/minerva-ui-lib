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
/** Nobody sees the second group either: selectors, and code points that Unicode keeps free for more of their kind. */
const FORMAT = /[\p{Cf}\p{Default_Ignorable_Code_Point}]/u
const SURROGATE = /\p{Cs}/u
const MARK = /^\p{M}$/u
/** Visible, and the most common by far. */
const PRINTABLE_ASCII = /^[ -~]*$/

/**
 * The most code points that count as one character. The longest that people write have ten, and none
 * has more than eight marks (ADR 0056).
 */
const MOST_IN_ONE = 16

/*
 * Where Unicode knows a variation selector, by the character before it (ADR 0056). For each other
 * place, and for a second selector in a row, there is a marker.
 */
const MONGOLIAN_LETTER = /[\p{Script=Mongolian}&&\p{L}]/v
/** Letters of Khamti, Aiton and Phake, written with a dot. */
const DOTTED_LETTER = /[\u1000\u1002\u1004\u1010\u1011\u1015\u1019\u101A\u101C\u101D\u1022\u1031\u1075\u1078\u107A\u1080\uAA60-\uAA66\uAA6B\uAA6C\uAA6F\uAA7A]/
/** Emoji that can also be drawn as text. Not digits, `#` and `*`: theirs belong in a keycap, which is in the list of emoji. */
const TWO_STYLES =
  /[[\p{Emoji}&&[\u0080-\uFFFF]][\p{Emoji}--\p{Emoji_Presentation}--\p{ASCII}]\u{1F004}\u{1F21A}\u{1F22F}\u{1F30D}-\u{1F30F}\u{1F315}\u{1F31C}\u{1F378}\u{1F393}\u{1F3A7}\u{1F3AC}-\u{1F3AE}\u{1F3C2}\u{1F3C4}\u{1F3C6}\u{1F3CA}\u{1F3E0}\u{1F3ED}\u{1F408}\u{1F415}\u{1F41F}\u{1F426}\u{1F442}\u{1F446}-\u{1F449}\u{1F44D}\u{1F44E}\u{1F453}\u{1F46A}\u{1F47D}\u{1F4A3}\u{1F4B0}\u{1F4B3}\u{1F4BB}\u{1F4BF}\u{1F4CB}\u{1F4DA}\u{1F4DF}\u{1F4E4}-\u{1F4E6}\u{1F4EA}-\u{1F4ED}\u{1F4F7}\u{1F4F9}-\u{1F4FB}\u{1F508}\u{1F50D}\u{1F512}\u{1F513}\u{1F550}-\u{1F567}\u{1F610}\u{1F687}\u{1F68D}\u{1F691}\u{1F694}\u{1F698}\u{1F6AD}\u{1F6B2}\u{1F6B9}\u{1F6BA}\u{1F6BC}]/v

let ideographs: ReadonlyMap<string, number> | undefined

/**
 * How many other shapes of a Chinese character Unicode names with U+FE00 to U+FE02. They stand for
 * its older, doubled code points, so the browser's own tables know them.
 */
function otherShapes(ideograph: string): number {
  if (!ideographs) {
    const counts = new Map<string, number>()
    for (const [first, last] of [
      [0xf900, 0xfaff],
      [0x2f800, 0x2fa1f],
    ] as const) {
      for (let point = first; point <= last; point++) {
        const char = String.fromCodePoint(point)
        const single = char.normalize('NFD')
        if (single !== char) counts.set(single, (counts.get(single) ?? 0) + 1)
      }
    }
    ideographs = counts
  }
  return ideographs.get(ideograph) ?? 0
}

/** Whether a variation selector has a known purpose after a character. */
function belongsAfter(selector: number, before: string): boolean {
  if (before === '' || before.length > ((before.codePointAt(0) ?? 0) > 0xffff ? 2 : 1)) return false
  if (selector === 0xfe0e || selector === 0xfe0f) return TWO_STYLES.test(before)
  // Shapes of names. Unicode registers them one by one, with these 32 so far.
  if (selector >= 0xe0100 && selector <= 0xe011f) return /\p{Unified_Ideograph}/u.test(before)
  if (selector >= 0x180b && selector <= 0x180f) return MONGOLIAN_LETTER.test(before)
  if (selector === 0xfe00 && DOTTED_LETTER.test(before)) return true
  return selector >= 0xfe00 && selector <= 0xfe02 && selector - 0xfe00 < otherShapes(before)
}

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
 * undefined for a visible one, and for a variation selector where it belongs.
 * @param piece - one character, or a whole emoji as `piecesOf` returns it
 * @param before - the visible piece directly before it, if there is one
 */
export function hiddenName(piece: string, before = ''): HiddenName | undefined {
  const codePoint = piece.codePointAt(0)
  if (codePoint === undefined || (codePoint >= 0x20 && codePoint < 0x7f)) return undefined
  // More than one code point: a known emoji, and the joiners in it belong there.
  if (piece.length > (codePoint > 0xffff ? 2 : 1)) return undefined
  const named = NAMED.get(codePoint)
  if (named) return named
  if (CONTROL.test(piece)) return 'control'
  if (FORMAT.test(piece)) return belongsAfter(codePoint, before) ? undefined : 'format'
  if (SURROGATE.test(piece)) return 'invalid'
  return undefined
}

/**
 * Finds the characters of a text that a reader would miss if they were left out without a word:
 * those with a marker, and every variation selector outside an emoji that Unicode recommends.
 * `UntrustedText` passes a selector on where it belongs, but an address loses it.
 * @param text - the text as it arrived
 */
export function hiddenCharacters(text: string): string[] {
  return tokenize(text, true).flatMap((token) => (token.kind === 'hidden' ? token.value : []))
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
 * as a marker. Accents beyond what a letter can need are taken for hidden ones.
 * @param text - the text as it arrived
 * @param address - whether it is part of an address, where no variation selector belongs outside an emoji
 */
export function tokenize(text: string, address = false): TextToken[] {
  const tokens: TextToken[] = []
  let run = ''
  let runStart = 0
  let offset = 0
  let before = ''
  let marks = 0
  for (const piece of piecesOf(text)) {
    let name = hiddenName(piece, address ? '' : before)
    if (!name) {
      // A hidden character between them does not start a new letter.
      marks = piece > '~' && MARK.test(piece) ? marks + 1 : 0
      if (marks >= MOST_IN_ONE) name = 'invalid'
    }
    if (name) {
      if (run) tokens.push({ kind: 'text', offset: runStart, value: run })
      tokens.push({ kind: 'hidden', offset, value: piece, name })
      run = ''
      runStart = offset + piece.length
      before = ''
    } else {
      run += piece
      before = piece
    }
    offset += piece.length
  }
  if (run) tokens.push({ kind: 'text', offset: runStart, value: run })
  return tokens
}

let segmenter: Intl.Segmenter | undefined

/** A text cut to a length, with the numbers for the note that says so. */
export interface Shortened {
  /** The kept part of the text, never cut inside a character a reader sees as one. */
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
 * @param maxLength - how many characters to keep, counted as a reader sees them: an emoji is one, and
 * so is each marker. A letter that holds more than any real one counts as several.
 */
export function shorten(text: string, maxLength: number): Shortened {
  const limit = Number.isFinite(maxLength) && maxLength > 0 ? Math.floor(maxLength) : 0
  // One unit is one character here, and it is the usual case.
  if (PRINTABLE_ASCII.test(text)) {
    const shown = Math.min(limit, text.length)
    return { text: text.slice(0, shown), total: text.length, shown, truncated: text.length > limit }
  }
  let total = 0
  let end = 0
  let offset = 0
  const count = (length: number): void => {
    offset += length
    total += 1
    if (total <= limit) end = offset
  }
  // A line break stands for each hidden character: nothing joins it, and no visible text has one.
  // One long text to segment is many times faster than thousands of short ones.
  const tokens = tokenize(text)
  const hidden = tokens.filter(({ kind }) => kind === 'hidden')
  const outline = tokens.map(({ kind, value }) => (kind === 'hidden' ? '\n' : value)).join('')
  let nextHidden = 0
  segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const { segment } of segmenter.segment(outline)) {
    if (segment === '\n') {
      count(hidden[nextHidden]?.value.length ?? 0)
      nextHidden += 1
    } else if (segment.length <= MOST_IN_ONE) {
      count(segment.length)
    } else {
      const chars = Array.from(segment)
      count(chars.slice(0, MOST_IN_ONE).join('').length)
      for (const char of chars.slice(MOST_IN_ONE)) count(char.length)
    }
  }
  const truncated = total > limit
  return { text: truncated ? text.slice(0, end) : text, total, shown: truncated ? limit : total, truncated }
}

/** No domain is longer (RFC 1035, 2.3.4, without the length bytes and the root). */
const MOST_IN_DOMAIN = 253
/** What is left in a domain of a letter outside ASCII, which may hold thousands of characters. */
const CODED = /(?:^|\.)xn--|\[U\+|[^ -~]/i

/**
 * Cuts a domain with hidden characters or a coded form, if it is longer than any real one. It keeps
 * the end, which says whose it is. A domain in plain letters is never cut.
 * @param domain - the domain in its coded form: ASCII and hidden characters only
 */
export function shortenDomain(domain: string): Shortened {
  if (domain.length <= MOST_IN_DOMAIN || !CODED.test(domain)) return { text: domain, total: domain.length, shown: domain.length, truncated: false }
  const chars = Array.from(domain)
  const kept = chars.slice(-MOST_IN_DOMAIN)
  return { text: kept.join(''), total: chars.length, shown: kept.length, truncated: chars.length > kept.length }
}

/**
 * The numbers for one note about several parts of an address: those of the parts that were cut.
 * Undefined if none was.
 * @param parts - the parts, each cut on its own
 */
export function cutNote(parts: readonly Shortened[]): { shown: number; total: number } | undefined {
  const cut = parts.filter(({ truncated }) => truncated)
  if (cut.length === 0) return undefined
  return { shown: cut.reduce((sum, { shown }) => sum + shown, 0), total: cut.reduce((sum, { total }) => sum + total, 0) }
}

const LETTER = /\p{L}/u
/** The blocks of the scripts that are written from right to left, such as Hebrew and Arabic. */
const RIGHT_TO_LEFT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u

/**
 * The direction a text has by its first letter, as `dir="auto"` finds it. That one would skip the
 * `<bdi>` in which untrusted text stands, and read the page as left to right. Without a letter the
 * text follows the page.
 */
export function directionOf(text: string): 'ltr' | 'rtl' | undefined {
  const letter = LETTER.exec(text)?.[0]
  return letter === undefined ? undefined : RIGHT_TO_LEFT.test(letter) ? 'rtl' : 'ltr'
}
