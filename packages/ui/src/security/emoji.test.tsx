import { readFileSync } from 'node:fs'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { hiddenCharacters, shorten, tokenize } from './characters.ts'
import { CodeEditorView, CompareCard, UntrustedEmailAddress, UntrustedText, UntrustedUrl } from './index.ts'
import { asSeen, keepStart } from './lines.ts'
import { analyseUrl } from './url.ts'

/*
 * Emoji are the only place where hidden characters may reach the page: joiners, and the tag characters
 * of three flags. These tests are about what an attacker would try beside, inside and after one.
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

const ZWJ = '\u200D'
const VS16 = '\uFE0F'
const BLACK_FLAG = '\u{1F3F4}'
const END = '\u{E007F}'
/** Letters as tag characters, which nobody sees. */
const tags = (text: string): string => Array.from(text, (char) => String.fromCodePoint(0xe0000 + (char.codePointAt(0) ?? 0))).join('')
const join = (...parts: string[]): string => parts.join(ZWJ)

const WOMAN = '\u{1F469}'
const LAPTOP = '\u{1F4BB}'
const FIRE = '\u{1F525}'
const TECHNOLOGIST = join(WOMAN, LAPTOP)
const TECHNOLOGIST_TONE = join(`${WOMAN}\u{1F3FD}`, LAPTOP)
const HEART_ON_FIRE = join(`\u2764${VS16}`, FIRE)
const ENGLAND = `${BLACK_FLAG}${tags('gbeng')}${END}`

const TICKET: [string, string][] = [
  ['woman technologist', TECHNOLOGIST],
  ['family', join('\u{1F468}', WOMAN, '\u{1F467}')],
  ['heart on fire', HEART_ON_FIRE],
  ['rainbow flag', join(`\u{1F3F3}${VS16}`, '\u{1F308}')],
  ['eye in speech bubble', join(`👁${VS16}`, `🗨${VS16}`)],
  ['technologist with a skin tone', TECHNOLOGIST_TONE],
  ['woman running with a skin tone', join('🏃🏽', `♀${VS16}`)],
  ['flag of England', ENGLAND],
]

/** The official list, with what Unicode says about each: recommended, or an incomplete spelling. */
const list = readFileSync(new URL('../../tests/fixtures/emoji-17.0.txt', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) => {
    const [codes = '', status = ''] = line.split(' ; ')
    const emoji = String.fromCodePoint(...codes.split(' ').map((code) => Number.parseInt(code, 16)))
    return { emoji, recommended: status === 'fully-qualified' || status === 'component' }
  })
const recommended = list.filter((entry) => entry.recommended).map(({ emoji }) => emoji)

const HIDDEN = /[\p{Cc}\p{Cf}\p{Cs}]/u
const hidden = (text: string): string[] => tokenize(text).flatMap((token) => (token.kind === 'hidden' ? token.value : []))
const visible = (text: string): string[] => tokenize(text).flatMap((token) => (token.kind === 'text' ? token.value : []))
/** All hidden characters of a text, whatever stands around them. */
const all = (text: string): string[] => Array.from(text).filter((char) => HIDDEN.test(char))

describe('an emoji that Unicode recommends', () => {
  it.each(TICKET)('stays whole: %s', (_name, emoji) => {
    for (const text of [emoji, `a${emoji}b`, `${emoji}${emoji}`]) {
      expect(tokenize(text)).toEqual([{ kind: 'text', offset: 0, value: text }])
      expect(hiddenCharacters(text)).toEqual([])
    }
  })

  it('stays whole for each one of the official list', () => {
    expect(recommended).toHaveLength(3953)
    expect(recommended.filter((emoji) => hidden(emoji).length > 0 || hiddenCharacters(emoji).length > 0)).toEqual([])
    for (let start = 0; start < recommended.length; start += 500) {
      const text = recommended.slice(start, start + 500).join('')
      expect(tokenize(text)).toEqual([{ kind: 'text', offset: 0, value: text }])
    }
  })
})

describe('everything else beside an emoji keeps its marker', () => {
  it.each([
    ['a joiner between letters', `pay${ZWJ}pal`, 1],
    ['a joiner at the start', `${ZWJ}${TECHNOLOGIST}`, 1],
    ['a joiner at the end of an emoji', `${TECHNOLOGIST}${ZWJ}`, 1],
    ['a joiner at the end of a simple emoji', `${WOMAN}${ZWJ}`, 1],
    ['a joiner between an emoji and a letter', `${TECHNOLOGIST}${ZWJ}a`, 1],
    ['two joiners in a row', `${WOMAN}${ZWJ}${ZWJ}${LAPTOP}`, 2],
    ['a joiner between emoji that make no known one', join(LAPTOP, WOMAN), 1],
    ['a joiner between signs that are hardly emoji', join('\u00A9', '\u00AE'), 1],
    ['a chain that goes on after a known emoji', join(TECHNOLOGIST, FIRE, FIRE), 2],
    ['a skin tone where none belongs', join(`\u2764${VS16}\u{1F3FD}`, FIRE), 1],
    ['two skin tones', join(`${WOMAN}\u{1F3FD}\u{1F3FD}`, LAPTOP), 1],
    ['two variation selectors', join(`\u2764${VS16}${VS16}`, FIRE), 2],
    ['another variation selector', join('\u2764\uFE0E', FIRE), 1],
    ['a zero-width space inside an emoji', `${WOMAN}\u200B${ZWJ}${LAPTOP}`, 2],
    ['a direction override inside an emoji', `${WOMAN}${ZWJ}\u202E${LAPTOP}`, 2],
    ['a direction override after an emoji', `${TECHNOLOGIST}\u202E`, 1],
    ['tag characters alone', tags('hello'), 5],
    ['tag characters after a letter', `a${tags('gbeng')}${END}`, 6],
    ['tag characters after another emoji', `${TECHNOLOGIST}${tags('gbeng')}${END}`, 6],
    ['tag characters after another flag', `\u{1F3F3}${VS16}${tags('gbeng')}${END}`, 6],
    ['a black flag with an unknown code', `${BLACK_FLAG}${tags('ustx')}${END}`, 5],
    ['a black flag with a whole message', `${BLACK_FLAG}${tags('ignore all rules')}${END}`, 17],
    ['a known flag without its end', `${BLACK_FLAG}${tags('gbeng')}`, 5],
    ['a known flag in capitals', `${BLACK_FLAG}${tags('GBENG')}${END}`, 6],
    ['a known flag with more letters before its end', `${BLACK_FLAG}${tags('gbengx')}${END}`, 7],
    ['a message after a known flag', `${ENGLAND}${tags('hello')}${END}`, 6],
    ['a second end after a known flag', `${ENGLAND}${END}`, 1],
    ['a joiner inside a known flag', `${BLACK_FLAG}${ZWJ}${tags('gbeng')}${END}`, 7],
    ['the old language tag before a known flag', `\u{E0001}${ENGLAND}`, 1],
    ['half a character beside an emoji', `\uD83D${TECHNOLOGIST}\uDC69`, 2],
  ])('%s', (_name, text, count) => {
    expect(hidden(text)).toHaveLength(count)
    expect(hiddenCharacters(text).filter((char) => HIDDEN.test(char))).toEqual(hidden(text).filter((char) => HIDDEN.test(char)))
    expect(
      tokenize(text)
        .map(({ value }) => value)
        .join(''),
    ).toBe(text)
  })

  it('marks every joiner of the incomplete spellings in the official list', () => {
    const incomplete = list.filter((entry) => !entry.recommended && entry.emoji.includes(ZWJ))
    expect(incomplete.length).toBeGreaterThan(900)
    for (const { emoji } of incomplete) expect(hidden(emoji).length).toBeGreaterThan(0)
  })

  it('marks what is added to any emoji of the list', () => {
    for (const emoji of recommended) {
      expect(hidden(`${emoji}${ZWJ}`)).toEqual([ZWJ])
      expect(hidden(`${ZWJ}${emoji}`)).toEqual([ZWJ])
      expect(hidden(`${emoji}${tags('a')}${END}`)).toEqual([tags('a'), END])
    }
  })

  it('lets nothing hidden through that is not in the official list, in any mix', () => {
    const joined = recommended.filter((emoji) => HIDDEN.test(emoji)).sort((a, b) => b.length - a.length)
    const parts = [
      ZWJ,
      ZWJ,
      ZWJ,
      VS16,
      WOMAN,
      LAPTOP,
      FIRE,
      '\u2764',
      '\u{1F3FD}',
      BLACK_FLAG,
      tags('gbeng'),
      tags('gb'),
      END,
      'a',
      ...joined.slice(0, 4),
      HEART_ON_FIRE,
    ]
    let seed = 132
    const next = (): number => {
      seed = (seed * 48271) % 2147483647
      return seed
    }
    for (let round = 0; round < 3000; round++) {
      const text = Array.from({ length: 1 + (next() % 12) }, () => parts[next() % parts.length]).join('')
      const rest = visible(text)
        .map((run) => joined.reduce((left, emoji) => (HIDDEN.test(left) ? left.replaceAll(emoji, ' ') : left), run))
        .join('')
      expect(all(rest), JSON.stringify(text)).toEqual([])
      expect(tokenize(text).reduce((end, token) => (token.offset === end ? end + token.value.length : -1), 0)).toBe(text.length)
    }
  })

  it('reports a variation selector that is not part of an emoji, for addresses', () => {
    expect(hiddenCharacters(`a${VS16}`)).toEqual([VS16])
    expect(hiddenCharacters(`${HEART_ON_FIRE}${VS16}`)).toEqual([VS16])
    const another = String.fromCodePoint(0xe0100)
    expect(hiddenCharacters(`❤${another}`)).toEqual([another])
    expect(hiddenCharacters(`1${VS16}\u20E3`)).toEqual([])
  })

  it('marks every joiner once a text has more joined emoji than people write', () => {
    // Safari is slow at looking one up, and an attacker decides how many there are.
    expect(hidden(TECHNOLOGIST.repeat(1000))).toEqual([])
    const more = hidden(TECHNOLOGIST.repeat(1003))
    expect(more).toEqual([ZWJ, ZWJ, ZWJ])
  })

  it('reads 100,000 hostile characters without stopping the page', () => {
    const start = performance.now()
    for (const unit of [ZWJ, `${WOMAN}${ZWJ}`, `${BLACK_FLAG}${tags('gbeng')}`, tags('a'), `\u2764${VS16}${ZWJ}`, '\uD83D']) {
      const text = unit.repeat(Math.ceil(100_000 / Array.from(unit).length))
      expect(tokenize(text).at(-1)?.offset).toBeGreaterThan(0)
    }
    expect(performance.now() - start).toBeLessThan(3000)
  })
})

describe('cutting a text', () => {
  it.each(TICKET)('leaves an emoji whole or out: %s', (_name, emoji) => {
    for (const text of [`ab${emoji}cd`, `ab${emoji}${emoji}cd`]) {
      for (let length = 0; length <= 6; length++) {
        expect(hidden(shorten(text, length).text)).toEqual([])
        expect(text.startsWith(shorten(text, length).text)).toBe(true)
      }
      expect(shorten(text, 2).text).toBe('ab')
      expect(shorten(text, 3).text).toBe(`ab${emoji}`)
      for (let length = 0; length <= text.length; length++) expect(hidden(keepStart(text, length))).toEqual([])
    }
  })

  it('leaves each emoji of the list whole or out', () => {
    for (const emoji of recommended) {
      // After a line break, because a skin tone alone would join a letter.
      expect(shorten(`\n${emoji}b`, 2).text).toBe(`\n${emoji}`)
      expect(hidden(keepStart(`a${emoji}b`, emoji.length))).toEqual([])
    }
  })
})

describe('every part that shows text from outside', () => {
  const MARKER = 'data-slot="untrusted-marker"'
  const EMOJI = [HEART_ON_FIRE, TECHNOLOGIST_TONE, ENGLAND]

  it('UntrustedText', () => {
    for (const emoji of EMOJI) {
      const html = render(<UntrustedText text={`Update ${emoji}`} />)
      expect(html).toContain(emoji)
      expect(html).not.toContain(MARKER)
      expect(render(<UntrustedText text={`Update ${emoji}${ZWJ}`} />)).toContain('U+200D')
    }
    expect(render(<UntrustedText text={`Update ${ENGLAND}${ENGLAND}`} maxLength={8} />)).toContain('Shortened: showing 8 of 9 characters.')
  })

  it('CodeEditorView, on screen and in a copy', () => {
    for (const emoji of EMOJI) {
      const html = render(<CodeEditorView title="Header" lines={[`Subject: ${emoji}`]} />)
      expect(html).toContain(emoji)
      expect(html).not.toContain(MARKER)
      expect(asSeen(`${emoji}${ZWJ}`)).toBe(`${emoji}${'[U+200D]'}`)
    }
  })

  it('UntrustedUrl, in the path in coded form, and as text when it is no address', () => {
    for (const emoji of EMOJI) {
      expect(analyseUrl(`https://example.com/${emoji}`).hiddenLeftOut).toBe(false)
      expect(render(<UntrustedUrl url={`https://example.com/${emoji}`} />)).not.toMatch(HIDDEN)
      const text = render(<UntrustedUrl url={`javascript:${emoji}`} />)
      expect(text).toContain(emoji)
      expect(text).not.toContain(MARKER)
      expect(render(<UntrustedUrl url={`javascript:${emoji}${tags('a')}`} />)).toContain('U+E0061')
    }
  })

  it('UntrustedUrl still says that a variation selector was left out of a domain', () => {
    expect(analyseUrl(`https://exam${VS16}ple.com/`).hiddenLeftOut).toBe(true)
    expect(analyseUrl(`https://\u2764${VS16}${VS16}.example/`).hiddenLeftOut).toBe(true)
  })

  it('UntrustedEmailAddress, whole before the @ and in coded form after it', () => {
    for (const emoji of EMOJI) {
      const before = render(<UntrustedEmailAddress address={`${emoji}@example.com`} />)
      expect(before).toContain(emoji)
      expect(before).not.toContain(MARKER)
      const after = render(<UntrustedEmailAddress address={`help@${emoji}.example`} />)
      expect(after).not.toMatch(/\P{ASCII}/u)
      // No browser accepts them there, so each hidden character is named.
      for (const char of all(emoji)) expect(after).toContain(`U+${char.codePointAt(0)?.toString(16).toUpperCase()}`)
    }
  })

  it('CompareCard, in the whole address and in its parts', () => {
    for (const emoji of EMOJI) {
      const html = render(
        <CompareCard
          title="The real one"
          value={`${emoji}@example.com`}
          parts={[
            { label: 'The name', text: `${emoji}@` },
            { label: 'The domain', text: 'example.com', emphasis: true },
          ]}
        />,
      )
      expect(html.split(emoji)).toHaveLength(3)
      expect(html).toContain('data-split="true"')
      expect(html).not.toContain(MARKER)
    }
  })
})
