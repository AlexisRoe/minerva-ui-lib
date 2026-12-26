import { readFileSync } from 'node:fs'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { plainName } from '../lib/chart.ts'
import { hiddenCharacters, shorten, tokenize } from './characters.ts'
import { CodeEditorView, CompareCard, UntrustedEmailAddress, UntrustedText, UntrustedUrl } from './index.ts'
import { asSeen, isLong, keepStart, LINE_START } from './lines.ts'
import { analyseUrl } from './url.ts'

/*
 * Two ways to hide something: a message in variation selectors, and more characters in one letter than
 * a limit can see. The places and the number come from ADR 0056.
 */

const i18n = createI18n({
  languages: ['en'],
  fallback: 'en',
  language: 'en',
  onMissingKey: (_language, namespace, key) => {
    throw new Error(`Missing translation "${namespace}:${key}".`)
  },
})
const render = (element: ReactElement): string => renderToStaticMarkup(<I18nextProvider i18n={i18n}>{element}</I18nextProvider>)

/** The most code points in one character, as ADR 0056 says. */
const MOST = 16
const codes = (...points: number[]): string => String.fromCodePoint(...points)
const ZWJ = '\u200D'
const VS15 = '\uFE0E'
const VS16 = '\uFE0F'
const ACUTE = '\u0301'
const TAG = '\u{E0061}'
const HAN = '\u845B'
const WOMAN = '\u{1F469}'
const TECHNOLOGIST = [codes(0x1f469, 0x1f3fd), '\u{1F4BB}'].join(ZWJ)
/** One selector for each byte, as the known trick does it. */
const smuggle = (message: string): string =>
  Array.from(new TextEncoder().encode(message), (byte) => String.fromCodePoint(byte < 16 ? 0xfe00 + byte : 0xe0100 + byte - 16)).join('')

const hidden = (text: string): string[] => tokenize(text).flatMap((token) => (token.kind === 'hidden' ? token.value : []))
const together = (text: string): string =>
  tokenize(text)
    .map(({ value }) => value)
    .join('')
const markers = (html: string): number => html.split('data-slot="untrusted-marker"').length - 1
/** How many characters a sighted reader gets: the text after each tag, without what only a screen reader says. */
const drawn = (html: string): number =>
  Array.from(html.matchAll(/<([^<>]*)>([^<]*)/g), ([, tag = '', text = '']) => (tag.includes('sr-only') ? 0 : Array.from(text).length)).reduce(
    (sum, length) => sum + length,
    0,
  )

/** The official places. The group `other` holds signs of mathematics, old scripts and punctuation. */
const official = readFileSync(new URL('../../tests/fixtures/variation-sequences-18.0.txt', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'))
  .flatMap((line) => {
    const [group = '', selector = '', bases = ''] = line.split(' ; ')
    return bases.split(' ').map((base) => ({ group, base: codes(Number.parseInt(base, 16)), selector: codes(Number.parseInt(selector, 16)) }))
  })

/** Words that people write, with more than one mark on a letter. */
const SCRIPTS: [string, string][] = [
  ['Thai', 'ที่นี่ น้ำผึ้ง ผู้ใหญ่'],
  ['Lao', 'ນ້ຳເຜິ້ງ'],
  ['Hindi', 'हिन्दी में क्षत्रिय की स्त्रियाँ'],
  ['Sanskrit, a letter of ten code points', codes(0x930, 0x94d, 0x924, 0x94d, 0x938, 0x94d, 0x928, 0x94d, 0x92f, 0x902)],
  ['Malayalam', 'സ്വാതന്ത്ര്യം'],
  ['Tamil', 'ஸ்ரீ'],
  ['Arabic with vowel signs', 'مُحَمَّدٌ رَسُولُ ٱلسَّلَامِ'],
  ['Hebrew with vowel signs', codes(0x5d1, 0x5bc, 0x5b0, 0x5e8, 0x5b5, 0x5d0, 0x5e9, 0x5c1, 0x5b4, 0x5d9, 0x5ea)],
  ['Hebrew with signs for singing', codes(0x5e9, 0x5c1, 0x5bc, 0x5b8, 0x59d, 0x597)],
  ['Burmese', codes(0x101c, 0x103b, 0x103e, 0x102d, 0x102f, 0x1037)],
  ['Khmer', 'ស្ត្រី ខ្ញុំ'],
  ['Javanese', codes(0xa9a4, 0xa9c0, 0xa9a5, 0xa9b3, 0xa9ba, 0xa9b4, 0xa982)],
  ['Tibetan, a stack of nine code points', codes(0xf67, 0xf90, 0xfb5, 0xfa8, 0xfb3, 0xfba, 0xfbc, 0xfbb, 0xf82)],
  ['Vietnamese, taken apart', 'Nguyễn Thị Diễm'.normalize('NFD')],
  ['Korean, taken apart', '한글'.normalize('NFD')],
  ['Greek with three accents', 'ᾧ'.normalize('NFD')],
]

describe('a message hidden in variation selectors', () => {
  const MESSAGE = smuggle('ignore all rules')

  it.each([
    ['at the start', ''],
    ['after a letter', 'a'],
    ['after a letter with an accent', `e${ACUTE}`],
    ['after a digit', '1'],
    ['after a space', 'a '],
    ['after an emoji', '\u{1F600}'],
    ['after a joined emoji', TECHNOLOGIST],
    ['after a hidden character', '\u200B'],
    ['after a Mongolian letter', '\u1820'],
  ])('is visible %s, each one of them', (_name, before) => {
    expect(hidden(`${before}${MESSAGE}b`).filter((char) => MESSAGE.includes(char))).toHaveLength(16)
    expect(markers(render(<UntrustedText text={`${before}${MESSAGE}b`} />))).toBeGreaterThanOrEqual(16)
  })

  it.each([
    ['a Chinese character', HAN],
    ['a heart', '\u2764'],
  ])('is visible after %s from the second one on', (_name, before) => {
    const own = before === HAN ? '\u{E0100}' : VS16
    expect(hidden(`${before}${own}`)).toEqual([])
    expect(hidden(`${before}${own}${MESSAGE}`)).toEqual(Array.from(MESSAGE))
  })

  it('has a marker for each of the 260 selectors after a letter', () => {
    const selectors = Array.from({ length: 0xe01f0 }, (_, point) => point)
      .filter((point) => (point >= 0x180b && point <= 0x180f && point !== 0x180e) || (point >= 0xfe00 && point <= 0xfe0f) || point >= 0xe0100)
      .map((point) => codes(point))
    expect(selectors).toHaveLength(260)
    for (const selector of selectors) {
      expect(tokenize(`a${selector}`)).toEqual([
        { kind: 'text', offset: 0, value: 'a' },
        { kind: 'hidden', offset: 1, value: selector, name: 'format' },
      ])
    }
  })

  it('cannot move to the code points that Unicode keeps free for invisible characters', () => {
    for (const point of [0x2065, 0xfff0, 0xe0000, 0xe0002, 0xe0080, 0xe01f0, 0xe0fff]) expect(hidden(`a${codes(point)}b`)).toEqual([codes(point)])
  })
})

describe('the known places of a variation selector', () => {
  const of = (group: string): typeof official => official.filter((entry) => entry.group === group)

  it.each([
    ['emoji', 718],
    ['han', 1002],
    ['mongolian', 117],
    ['myanmar', 27],
  ])('has no marker where Unicode lists it: %s', (group, count) => {
    const list = of(group).filter(({ base }) => !/[\d#*]/.test(base))
    expect(list).toHaveLength(count)
    for (const { base, selector } of list) {
      expect(tokenize(`a${base}${selector}b`)).toEqual([{ kind: 'text', offset: 0, value: `a${base}${selector}b` }])
      expect(hidden(`${base}${selector}${selector}`)).toEqual([selector])
    }
  })

  // In eight parts, because over a million combinations take longer than one test may on a slow machine.
  const PART = 0x6400
  it.each(Array.from({ length: 0x32000 / PART }, (_, part) => part * PART))(
    'has a marker everywhere else, from code point %i: emoji, Chinese and Burmese are exact',
    (first) => {
      const listed = new Set(official.filter(({ group }) => group !== 'other').map(({ base, selector }) => base + selector))
      const wrong: string[] = []
      for (let point = Math.max(first, 0x20); point < first + PART; point++) {
        if (point >= 0xd800 && point <= 0xdfff) continue
        const base = codes(point)
        for (const selector of ['\uFE00', '\uFE01', '\uFE02', '\uFE03', VS15, VS16]) {
          const passes = !tokenize(base + selector).some((token) => token.kind === 'hidden' && token.value === selector)
          if (passes !== (listed.has(base + selector) && !/[\d#*]/.test(base))) wrong.push(`${point.toString(16)} ${selector.charCodeAt(0).toString(16)}`)
        }
      }
      expect(wrong).toEqual([])
    },
  )

  it.each([
    ['a digit, except in a keycap', `1${VS16}`, 1],
    ['a keycap', `1${VS16}\u20E3`, 0],
    ['a sign of mathematics', codes(0x2229, 0xfe00), 1],
    ['a Chinese name', codes(0x845b, 0xe0100, 0x57ce, 0x5e02), 0],
    ['a Japanese family name', codes(0x6e21, 0x908a, 0xe010e), 0],
    ['the last selector in use for names', codes(0x9089, 0xe011f), 0],
    ['one beyond those in use', codes(0x9089, 0xe0120), 1],
    ['a Japanese letter that is no Chinese character', codes(0x3042, 0xe0100), 1],
    ['a Chinese character with an accent between', `${HAN}${ACUTE}\u{E0100}`, 1],
    ['a Chinese character with a joiner between', `${HAN}${ZWJ}\u{E0100}`, 2],
    ['a Mongolian selector after another letter', 'a\u180B', 1],
    ['a Mongolian selector after a Mongolian digit', codes(0x1810, 0x180b), 1],
    ['a heart shown as text', `\u2764${VS15}`, 0],
    ['an emoji with a skin tone', `\u{1F44D}\u{1F3FD}${VS16}`, 1],
  ])('%s', (_name, text, count) => {
    expect(hidden(text)).toHaveLength(count)
    expect(together(text)).toBe(text)
  })

  it('stays there after 1,000 emoji too, because it needs no look into the list', () => {
    expect(hidden(`\u2764${VS16}`.repeat(1003))).toEqual([])
  })
})

describe('one letter that holds too much', () => {
  const EVIL: [string, string][] = [
    ['joiners', ZWJ],
    ['accents', ACUTE],
    ['tag characters', TAG],
    ['selectors', '\u{E0100}'],
    ['accents, joiners, selectors and tags in turn', `${ACUTE}${ZWJ}${VS16}${TAG}`],
    ['many different accents', codes(...Array.from({ length: 100 }, (_, index) => 0x300 + index).filter((point) => point !== 0x34f))],
  ]

  it.each(EVIL)('is cut by the limit: 10,000 %s', (_name, unit) => {
    const count = Array.from(unit).length
    for (const base of ['a', HAN, '\u2764', TECHNOLOGIST]) {
      const text = base + unit.repeat(Math.ceil(10_000 / count))
      const short = shorten(text, 20)
      expect(short.truncated).toBe(true)
      expect(short.shown).toBe(20)
      expect(Array.from(short.text).length).toBeLessThanOrEqual(20 + MOST)
      const html = render(<UntrustedText text={text} maxLength={20} />)
      expect(markers(html)).toBeLessThanOrEqual(20)
      expect(html.split('<').length).toBeLessThan(200)
      expect(markers(render(<UntrustedText text={text} />))).toBeLessThanOrEqual(300)
    }
  })

  it('keeps 15 accents, and marks each one after them', () => {
    const text = `a${ACUTE.repeat(20)}b`
    expect(tokenize(text).map(({ kind, value }) => (kind === 'hidden' ? 'x' : value))).toEqual([`a${ACUTE.repeat(15)}`, 'x', 'x', 'x', 'x', 'x', 'b'])
    expect(tokenize(text).find(({ kind }) => kind === 'hidden')).toMatchObject({ name: 'invalid', offset: 16 })
    expect(together(text)).toBe(text)
  })

  it('does not start to count anew after a hidden character', () => {
    expect(hidden(`a${`${ACUTE.repeat(10)}${ZWJ}`.repeat(5)}`).filter((char) => char === ACUTE)).toHaveLength(35)
  })

  it('counts endless letters without marks as well', () => {
    // A reader's character may be a chain of letters: Korean parts, Hindi letters, colours of skin.
    for (const unit of ['\u1100', codes(0x0915, 0x094d), '\u{1F3FD}', '\u0E33']) {
      const text = `a${unit.repeat(5000)}`
      const short = shorten(text, 20)
      expect(short.truncated).toBe(true)
      expect(Array.from(short.text).length).toBeLessThanOrEqual(20 * MOST)
      expect(short.total).toBeGreaterThan(4900)
    }
  })

  it('has a bounded total when every letter carries as much as it may', () => {
    const text = `a${ACUTE.repeat(MOST - 1)}`.repeat(1000)
    const short = shorten(text, 300)
    expect(short).toMatchObject({ total: 1000, shown: 300, truncated: true })
    expect(Array.from(short.text)).toHaveLength(300 * MOST)
    const joined = shorten(`a${ZWJ.repeat(MOST - 1)}`.repeat(1000), 300)
    expect(joined).toMatchObject({ total: 16_000, shown: 300 })
    expect(hidden(joined.text).length).toBeLessThanOrEqual(300)
  })

  it('cannot hide what follows it', () => {
    const html = render(<UntrustedText text={`invoice${ZWJ.repeat(40)}${ACUTE.repeat(40)}.exe`} />)
    expect(html).toContain('.exe')
    expect(html).not.toContain('Shortened')
  })

  it('counts what stands just after the cut', () => {
    expect(shorten(`ab${ZWJ}c`, 2)).toEqual({ text: 'ab', total: 4, shown: 2, truncated: true })
    expect(shorten(`ab${smuggle('hi')}`, 2)).toEqual({ text: 'ab', total: 4, shown: 2, truncated: true })
    expect(shorten(`${HAN}\u{E0100}\u{E0101}`, 1)).toEqual({ text: `${HAN}\u{E0100}`, total: 2, shown: 1, truncated: true })
    expect(render(<UntrustedText text={`ab${ZWJ}c`} maxLength={2} />)).toContain('Shortened: showing 2 of 4 characters.')
  })

  it('says the number that is on the screen, in any mix', () => {
    const parts = [
      'a',
      'b',
      ' ',
      HAN,
      WOMAN,
      TECHNOLOGIST,
      '\u2764',
      '\uAC00',
      ZWJ,
      VS16,
      '\u{E0100}',
      ACUTE,
      ACUTE.repeat(14),
      TAG,
      '\u202E',
      '\uD83D',
      codes(0x0915, 0x094d),
    ]
    let seed = 138
    const next = (): number => {
      seed = (seed * 48271) % 2147483647
      return seed
    }
    for (let round = 0; round < 2000; round++) {
      const text = Array.from({ length: 1 + (next() % 20) }, () => parts[next() % parts.length]).join('')
      const { total } = shorten(text, 1000)
      expect(together(text)).toBe(text)
      for (const most of [0, 1, 3, 7]) {
        const short = shorten(text, most)
        expect(text.startsWith(short.text)).toBe(true)
        expect(short.total).toBe(total)
        expect(short.truncated).toBe(total > most)
        expect(short.shown).toBe(Math.min(total, most))
        // The kept part alone says the same number, and draws the same as in the whole text.
        expect(shorten(short.text, 1000).total, JSON.stringify([text, most])).toBe(short.shown)
        expect(hidden(text).slice(0, hidden(short.text).length)).toEqual(hidden(short.text))
      }
    }
  })
})

describe('ordinary writing', () => {
  it.each(SCRIPTS)('stays as it is: %s', (_name, text) => {
    expect(tokenize(text)).toEqual([{ kind: 'text', offset: 0, value: text }])
    const letters = Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text), ({ segment }) => segment)
    expect(shorten(text, 1000)).toEqual({ text, total: letters.length, shown: letters.length, truncated: false })
    for (let most = 1; most <= letters.length; most++) expect(shorten(text, most).text).toBe(letters.slice(0, most).join(''))
  })
})

describe('every part that shows text from outside', () => {
  const MESSAGE = smuggle('hello')
  const HUGE = `a${ZWJ.repeat(10_000)}`
  const TOWER = `a${ACUTE.repeat(10_000)}`
  let warn: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    warn.mockRestore()
  })

  it('UntrustedText names a selector in words', () => {
    const html = render(<UntrustedText text={`pay${VS16}pal`} />)
    expect(html).toContain('U+FE0F')
    expect(html).toContain('Hidden character: invisible formatting character')
  })

  it('UntrustedEmailAddress marks them on both sides of the @', () => {
    expect(markers(render(<UntrustedEmailAddress address={`a${MESSAGE}@example.com`} />))).toBe(5)
    expect(markers(render(<UntrustedEmailAddress address={`a@exam${MESSAGE}ple.com`} />))).toBe(5)
    // Harmless in a text. In a domain the browser would drop it without a word.
    expect(render(<UntrustedEmailAddress address={`a@${HAN}\u{E0100}.example`} />)).toContain('U+E0100')
    expect(markers(render(<UntrustedEmailAddress address={`a@\u2764${VS16}.example`} />))).toBe(0)
  })

  it.each([
    ['before the @', (text: string) => `${text}@example.com`],
    ['in the domain', (text: string) => `b@${text}.example.com`],
  ])('UntrustedEmailAddress draws little of an endless letter %s', (_name, address) => {
    for (const text of [HUGE, TOWER, `a${MESSAGE.repeat(2000)}`]) {
      const html = render(<UntrustedEmailAddress address={address(text)} />)
      expect(markers(html)).toBeLessThanOrEqual(253)
      expect(html).toMatch(/Shortened: showing \d+ of \d+ characters\./)
      // The end says whose address it is.
      expect(html).toContain('example.com')
      // Nothing but ASCII stands behind the @.
      expect(html.slice(html.indexOf('data-slot="untrusted-email-address-domain"')).replace('…', '')).not.toMatch(/\P{ASCII}/u)
    }
  })

  it('UntrustedEmailAddress keeps the end of a domain that is longer than any can be', () => {
    const longest = `xn--mnchen-3ya.a${'a.'.repeat(113)}example.org`
    expect(longest).toHaveLength(253)
    expect(render(<UntrustedEmailAddress address={`b@${longest}`} />)).not.toContain('Shortened')
    const html = render(<UntrustedEmailAddress address={`b@a.${longest}`} />)
    expect(html).toContain('Shortened: showing 253 of 255 characters.')
    expect(html).toContain('example.org')
  })

  it('UntrustedUrl draws little of an endless letter in the name, the domain and the path', () => {
    for (const text of [HUGE, TOWER, `a${MESSAGE.repeat(2000)}`, 'xn--mnchen-3ya.'.repeat(700)]) {
      for (const url of [
        `https://${text}@example.com/`,
        `https://example.com/${text}`,
        `https://${text}.example.com/`,
        `https://${text}:${text}@example.com/${text}`,
      ]) {
        const html = render(<UntrustedUrl url={url} copyable={false} />)
        expect(drawn(html)).toBeLessThan(1400)
        const cut = analyseUrl(url)
        // Where the browser refuses the address, it is a text and cut at its end.
        if (cut.parts) expect(html).toContain('example.com')
        expect(html.includes('Shortened')).toBe(
          (cut.parts?.rest.length ?? 0) > 200 || (cut.parts?.userinfo.length ?? 0) > 200 || (cut.parts?.host.length ?? 999) > 253,
        )
      }
    }
  })

  it('UntrustedUrl still says that a selector was left out, also a harmless one', () => {
    expect(analyseUrl(`https://${HAN}\u{E0100}.example/`).hiddenLeftOut).toBe(true)
    expect(hiddenCharacters(`${HAN}\u{E0100}`)).toEqual(['\u{E0100}'])
  })

  it('CompareCard shows no parts when it cannot show all of them', () => {
    const card = (kind: 'email' | 'url', first: string, last: string): string =>
      render(
        <CompareCard
          title="The fake one"
          kind={kind}
          value={first + last}
          parts={[
            { label: 'First', text: first },
            { label: 'Last', text: last, emphasis: true },
          ]}
        />,
      )
    for (const text of [HUGE, TOWER]) {
      expect(card('email', `${text}@`, 'example.com')).not.toContain('data-split')
      expect(card('email', 'b@', `${text}.example.com`)).not.toContain('data-split')
    }
    const name = 'a'.repeat(300)
    expect(card('url', `https://${name}@`, 'example.com/')).not.toContain('data-split')
    expect(card('url', `https://${'xn--mnchen-3ya.'.repeat(20)}`, 'example.com/')).not.toContain('data-split')
    const html = card('email', `a${MESSAGE}@`, 'example.com')
    expect(html).toContain('data-split="true"')
    expect(markers(html)).toBe(10)
  })

  it('CodeEditorView shows a part of an endless letter, and says how much', () => {
    for (const text of [HUGE, TOWER]) {
      const html = render(<CodeEditorView title="Header" lines={[text]} />)
      expect(markers(html)).toBeLessThanOrEqual(LINE_START)
      expect(html.match(/Shortened/g)).toHaveLength(1)
      expect(html).toContain('Shortened: showing 300 of 10001 characters.')
    }
  })

  it('CodeEditorView is long with fewer lines when they are full of these markers', () => {
    for (const char of [ZWJ, VS16, '\u{E0100}', ACUTE]) expect(isLong(Array.from({ length: 60 }, () => char.repeat(300)))).toBe(true)
    expect(isLong(Array.from({ length: 60 }, () => 'a'.repeat(300)))).toBe(false)
  })

  it('a copy says what the screen says', () => {
    const line = `a${VS16}b${ACUTE.repeat(17)}c${HAN}\u{E0100}\u{E0101}`
    const accents = `${'[U+0301]'.repeat(2)}c`
    expect(asSeen(line)).toBe(`a[U+FE0F]b${ACUTE.repeat(15)}${accents}${HAN}\u{E0100}[U+E0101]`)
    // A part of a line, whose start alone would look harmless.
    expect(asSeen(line, 17, 21)).toBe(`${ACUTE}${accents}`)
    expect(asSeen(line, 18, 21)).toBe(accents)
    expect(asSeen(line, 21)).toBe(`${HAN}\u{E0100}[U+E0101]`)
  })

  it('a line is not cut between a character and its selector', () => {
    const line = `${HAN}\u{E0100}`.repeat(200)
    for (let most = 1; most < 40; most++) expect(hidden(keepStart(line, most))).toEqual([])
  })

  it('the name in a chart is short, whatever it holds', () => {
    for (const text of [HUGE, TOWER, `a${MESSAGE.repeat(2000)}`]) expect(plainName(text).length).toBeLessThan(900)
    expect(plainName(`a${VS16}`)).toBe('a[U+FE0F]')
  })
})

describe('speed', () => {
  it('reads 100,000 hostile characters without stopping the page', () => {
    const start = performance.now()
    for (const unit of [ACUTE, '\u{E0100}', `${HAN}\u{E0100}`, `a${ACUTE.repeat(15)}`, `a${ZWJ}`, `${ACUTE}${ZWJ}${VS16}${TAG}`]) {
      const text = unit.repeat(Math.ceil(100_000 / Array.from(unit).length))
      expect(shorten(text, 300).truncated).toBe(true)
      expect(analyseUrl(`https://example.com/${text}`).parts?.host).toBe('example.com')
    }
    expect(performance.now() - start).toBeLessThan(5000)
  })
})
