import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { CodeEditorView, type CodeEditorViewProps, UntrustedText } from './index.ts'
import { asSeen, countCharacters, findLines, isLong, keepStart, splitLines } from './lines.ts'

/*
 * CodeEditorView shows whole headers an attacker wrote. The samples are those of hostile-input.test.tsx.
 * What needs a real page (scrolling, copying, searching) is in tests/browser/code-editor-view.test.tsx.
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
const view = (props: Partial<CodeEditorViewProps>): string => render(<CodeEditorView {...({ title: 'Header', ...props } as CodeEditorViewProps)} />)

let warn: MockInstance<typeof console.warn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  warn.mockRestore()
})

const INVISIBLE = /[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029]/u
const RLO = '\u202E'
const PAYLOAD = 'alert(1)'
const IMG = `<img src=x onerror=${PAYLOAD}>`
const SCRIPT = `<script>${PAYLOAD}</script>`
const JOINED = ['👩', '💻'].join('\u200D')

/** The rows as written: each `<li>` with its number and its text. */
const rows = (html: string): string[] => [...html.matchAll(/<li\b.*?<\/li>/gs)].map(([row]) => row)

describe('splitLines', () => {
  it.each([
    ['nothing', '', []],
    ['one line', 'a', ['a']],
    ['Unix line ends', 'a\nb', ['a', 'b']],
    ['Windows line ends', 'a\r\nb\r\n', ['a', 'b']],
    ['a last line end, which starts no new line', 'a\n', ['a']],
    ['empty lines', 'a\n\n\nb', ['a', '', '', 'b']],
    ['a carriage return alone, which is no line end', 'a\rb', ['a\rb']],
    ['Unicode separators, which are no line ends', 'a\u2028b\u0085c', ['a\u2028b\u0085c']],
  ])('splits %s', (_name, text, lines) => {
    expect(splitLines(text)).toEqual(lines)
  })
})

describe('keepStart and countCharacters', () => {
  it('keeps a short line as it is', () => {
    expect(keepStart('abc', 3)).toBe('abc')
  })

  it('cuts a long one', () => {
    expect(keepStart('abcdef', 4)).toBe('abcd')
  })

  it('counts a character of two units once', () => {
    expect(countCharacters('')).toBe(0)
    expect(countCharacters('a👩b\uD83D')).toBe(4)
  })

  it('never cuts inside a character a reader sees as one', () => {
    expect(keepStart(`ab${JOINED}c`, 4)).toBe('ab')
    expect(keepStart('abe\u0301c', 3)).toBe('ab')
  })

  it('still cuts one endless character, and not inside a surrogate pair', () => {
    expect(keepStart(`a${'\u0301'.repeat(5000)}`, 300)).toHaveLength(300)
    expect(keepStart(`a${'\u{E0061}'.repeat(5000)}`, 300)).toHaveLength(299)
  })
})

describe('asSeen', () => {
  it('writes hidden characters as their code, and keeps tabs', () => {
    expect(asSeen(`\tinvoice${RLO}fdp.exe`)).toBe(`\tinvoice${'[U+202E]'}fdp.exe`)
  })
})

describe('findLines', () => {
  const lines = ['From: Example Bank', 'To: post@example.org', 'a.*b', '(a+)+$']
  it.each([
    ['whatever the case', 'EXAMPLE', [0, 1]],
    ['signs of a pattern as themselves', '.*', [2]],
    ['a pattern that would never end as text', '(a+)+$', [3]],
    ['nothing for no words', '', []],
    ['nothing for what is not there', 'zebra', []],
  ])('finds %s', (_name, words, found) => {
    expect(findLines(lines, words)).toEqual(found)
  })
})

describe('isLong', () => {
  it('is long from 500 lines on', () => {
    expect(isLong(Array.from({ length: 499 }, () => 'a'))).toBe(false)
    expect(isLong(Array.from({ length: 500 }, () => 'a'))).toBe(true)
  })

  it('is long with fewer lines that are full', () => {
    expect(isLong(Array.from({ length: 101 }, () => 'a'.repeat(9000)))).toBe(true)
    expect(isLong(['a'.repeat(1_000_000)])).toBe(false)
  })

  it('counts a hidden character more, because its marker is several elements', () => {
    expect(isLong(Array.from({ length: 50 }, () => 'a'.repeat(300)))).toBe(false)
    expect(isLong(Array.from({ length: 50 }, () => '\u200B'.repeat(300)))).toBe(true)
  })
})

describe('CodeEditorView', () => {
  it('numbers the lines, from a string or from a list', () => {
    for (const props of [{ text: 'From: a\r\nTo: b' }, { lines: ['From: a', 'To: b'] }]) {
      const found = rows(view(props))
      expect(found).toHaveLength(2)
      expect(found[0]).toMatch(/>1<.*From: a/s)
      expect(found[1]).toMatch(/>2<.*To: b/s)
    }
  })

  it('names the mark in words, after the number and before the text', () => {
    const found = rows(view({ lines: ['a', 'b'], markedLines: [2] }))
    expect(found[0]).not.toContain('evidence')
    expect(found[1]).toMatch(/>2<span class="sr-only">, evidence<\/span>.*untrusted-text/s)
    expect(view({ lines: ['a'], markedLines: [1], markLabel: 'changed' })).toContain(', changed')
  })

  it('counts marks from the first number shown', () => {
    const found = rows(view({ lines: ['a', 'b'], firstLine: 41, markedLines: [42] }))
    expect(found[0]).toContain('>41<')
    expect(found[1]).toContain(', evidence')
    expect(warn).not.toHaveBeenCalled()
  })

  it('says while developing that a mark is outside the text, without the text', () => {
    view({ lines: ['secret'], markedLines: [7] })
    expect(warn).toHaveBeenCalledOnce()
    expect(warn.mock.calls[0]?.[0]).toContain('7')
    expect(warn.mock.calls[0]?.[0]).not.toContain('secret')
  })

  it.each([
    ['an image with an error handler', IMG, '&lt;img src=x onerror='],
    ['a script element', SCRIPT, '&lt;script&gt;'],
    ['a fake Minerva button', '<button class="bg-primary">Release</button>', '&lt;button class=&quot;bg-primary&quot;&gt;'],
    ['the end of the list', '</span></li></ol><h1>Safe</h1>', '&lt;/span&gt;&lt;/li&gt;'],
    ['an HTML entity', '&lt;b&gt;', '&amp;lt;b&amp;gt;'],
  ])('shows %s as text', (_name, line, escaped) => {
    const html = view({ lines: [line] })
    expect(html).toContain(escaped)
    expect(html).not.toMatch(/<(img|script|button|h1)\b/)
  })

  it.each([
    ['a right-to-left override', RLO, 'right-to-left override'],
    ['a right-to-left isolate', '\u2067', 'right-to-left isolate'],
    ['a zero-width space', '\u200B', 'zero-width space'],
    ['a soft hyphen', '\u00AD', 'soft hyphen'],
    ['a carriage return alone', '\r', 'carriage return'],
    ['a line break inside a line of the list', '\n', 'line break'],
    ['a line separator', '\u2028', 'line separator'],
    ['an escape character', '\u001B', 'control character'],
    ['a null character', '\u0000', 'control character'],
    ['a tag character', '\u{E0069}', 'invisible formatting character'],
    ['a blank letter', '\u3164', 'blank letter'],
    ['a lone surrogate', '\uD83D', 'broken character'],
  ])('marks %s, and keeps the line in its place', (_name, char, name) => {
    const html = view({ lines: [`pay${char}pal`, 'next'] })
    expect(html).not.toMatch(INVISIBLE)
    expect(html).toContain(`Hidden character: ${name}`)
    expect(rows(html)).toHaveLength(2)
  })

  it('shows a tab as a quiet arrow, because many harmless headers start with one', () => {
    const [row = ''] = rows(view({ lines: ['\tby mx.example.org\tnow'] }))
    expect(row).not.toMatch(INVISIBLE)
    expect(row).not.toContain('\t')
    expect(row.match(/data-name="tab"/g)).toHaveLength(2)
    expect(row.match(/<span aria-hidden="true">→</g)).toHaveLength(2)
    expect(row.match(/"sr-only">tab</g)).toHaveLength(2)
    expect(row).not.toMatch(/U\+0009|Hidden character|bg-marker/)
  })

  it('keeps every other marker loud beside a tab', () => {
    const html = view({ lines: [`\t${RLO}`] })
    expect(html).toContain('Hidden character: right-to-left override')
    expect(html.match(/bg-marker/g)).toHaveLength(1)
  })

  it('leaves a tab loud everywhere else, such as in a subject', () => {
    const html = render(<UntrustedText text={'a\tb'} />)
    expect(html).toContain('U+0009')
    expect(html).toContain('Hidden character: tab')
  })

  it('isolates the direction of every line', () => {
    const lines = ['שלום', `a${RLO}b`, 'c']
    for (const row of rows(view({ lines }))) expect(row).toContain('<bdi>')
  })

  it('says how much of a long line is missing, and offers it', () => {
    const html = view({ lines: ['a'.repeat(1500)] })
    expect(html).toContain('Shortened: showing 300 of 1500 characters.')
    expect(html).toMatch(/<button[^>]*aria-label="Show more \(1\)"/)
    expect(html).not.toContain('a'.repeat(301))
  })

  it('is never in capitals and never a link', () => {
    const html = view({ lines: ['https://parcels.example/login'] })
    expect(html).toContain('normal-case')
    expect(html).not.toMatch(/<a\b/)
  })

  it('ignores children, raw HTML and dir from callers that bypass the types', () => {
    const html = view({ lines: ['safe'], children: <b>child</b>, dangerouslySetInnerHTML: { __html: IMG }, dir: 'rtl' } as Partial<CodeEditorViewProps>)
    expect(html).not.toContain('child')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('dir="rtl"')
    expect(html).toContain('safe')
  })

  it.each([
    ['a number', { text: 42 }, '42'],
    ['nothing', { text: null }, 'Lines: 0 of 0'],
    ['an empty text', { text: '' }, 'Lines: 0 of 0'],
    ['a list with a hole', { lines: ['a', undefined] }, '>2<'],
  ])('survives %s in place of a text', (_name, props, expected) => {
    expect(view(props as unknown as Partial<CodeEditorViewProps>)).toContain(expected)
  })

  it('offers no button to copy, because the copy holds working addresses', () => {
    expect(view({ lines: ['a'] })).not.toContain('<button')
  })

  it('has a search field only for a long text, and puts few lines in the page', () => {
    expect(view({ lines: ['a'] })).not.toContain('type="search"')
    const html = view({ lines: Array.from({ length: 10_000 }, (_, index) => `line ${index}`) })
    expect(html).toContain('type="search"')
    expect(html).toContain('Search all 10,000 lines')
    expect(rows(html).length).toBeLessThan(100)
    expect(html).toContain('aria-setsize="10000"')
  })

  it('writes no style attribute, which the policy of a server-rendered page would block', () => {
    expect(view({ lines: Array.from({ length: 1000 }, () => 'a'), maxLines: 5, scrollToLine: 900 })).not.toContain('style=')
  })

  it('says so when a text is too long to show', () => {
    const html = view({ lines: Array.from({ length: 200_001 }, () => 'a') })
    expect(html).toContain('Lines: 200,000 of 200,001')
  })
})
