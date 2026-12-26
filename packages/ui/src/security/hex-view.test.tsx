import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { HexTable } from './hex-table.tsx'
import { HexView, type HexViewProps } from './index.ts'

/*
 * HexView shows the bytes of a file an attacker sent. What needs a real page (keys, the mouse,
 * copying, the width) is in tests/browser/hex-view.test.tsx.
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
const view = (props: Partial<HexViewProps>): string => render(<HexView fileName="invoice.pdf" bytes={new Uint8Array()} {...props} />)
const PAYLOAD = 'alert(1)'
const IMG = `<img src=x onerror=${PAYLOAD}>`
const ascii = (text: string): Uint8Array => new TextEncoder().encode(text)
const names = (html: string): string[] => [...html.matchAll(/role="gridcell"[^>]*aria-label="([^"]*)"/g)].map(([, name]) => name ?? '')
/** What people see, without the elements. */
const seen = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')

let warn: MockInstance<typeof console.warn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  warn.mockRestore()
})

describe('the bytes', () => {
  it('names each one with value, character and offset', () => {
    expect(names(view({ bytes: new Uint8Array([0x4d, 0x20, 0x90, 0x00]) }))).toEqual([
      '4D, character M, offset 0x00000000',
      '20, character space, offset 0x00000001',
      '90, not printable, offset 0x00000002',
      '00, not printable, offset 0x00000003',
    ])
  })

  it('keeps offset, head and text from screen readers, which hear them with each byte', () => {
    const html = view({ bytes: ascii('MZ') })
    const read = html.replace(/<(td|thead)\b[^>]*aria-hidden="true".*?<\/\1>/gs, '')
    expect(read.match(/role="row"/g)).toHaveLength(1)
    expect(read).not.toContain('>M<')
    expect(read).toContain('>4D<')
  })

  it('never makes markup of them', () => {
    const html = view({ bytes: ascii(`${IMG}<script>${PAYLOAD}</script>`) })
    expect(html).not.toMatch(/<img|<script|<a\b/)
    expect(html).toContain('&lt;')
  })

  it('puts nothing but numbers, printable characters and dots into the page', () => {
    const html = view({ bytes: Uint8Array.from({ length: 256 }, (_, value) => value) })
    expect(html).not.toMatch(/[^\x20-\x7e·]/)
    expect(names(html)).toHaveLength(256)
  })

  it('has no style, address or picture', () => {
    expect(view({ bytes: ascii('http://example.com'), markedRanges: [{ offset: 0, length: 4, label: 'An address' }] })).not.toMatch(/style=|blob:|href=|src=/)
  })

  it('refuses what is not a Uint8Array, and does not say what it was', () => {
    const wrong = '<b>4D 5A</b>' as unknown as Uint8Array
    expect(() => view({ bytes: wrong })).toThrow('HexView: `bytes` has to be a Uint8Array')
    expect(() => view({ bytes: [0x4d] as unknown as Uint8Array })).toThrow(TypeError)
  })
})

describe('how much is shown', () => {
  it('says only the size when that is everything', () => {
    expect(seen(view({ bytes: ascii('MZ') }))).toContain('invoice.pdf 2 bytes ')
    expect(seen(view({ bytes: new Uint8Array(256) }))).toContain(' 256 bytes ')
  })

  it.each([
    [257, '257 bytes, bytes 0 to 255 shown'],
    [2_400_000, '2.4 MB, bytes 0 to 255 shown'],
  ])('shows the first 256 of %d bytes, and says so', (size, words) => {
    const html = view({ bytes: new Uint8Array(size) })
    expect(names(html)).toHaveLength(256)
    expect(seen(html)).toContain(words)
    expect(html).toContain(`aria-rowcount="${Math.ceil(size / 16)}"`)
  })

  it('says that a file is empty, without a table', () => {
    const html = view({ bytes: new Uint8Array() })
    expect(seen(html)).toContain('0 bytes This file is empty.')
    expect(html).not.toContain('role="grid"')
  })

  it('has right offsets and rows beyond 4 GB', () => {
    const start = 5 * 1024 ** 3
    const html = render(<HexTable bytes={ascii('MZ')} start={start} size={start + 2} marks={[]} labelledBy="title" />)
    expect(names(html)).toEqual(['4D, character M, offset 0x140000000', '5A, character Z, offset 0x140000001'])
    expect(html).toContain(`aria-rowindex="${start / 16 + 1}"`)
    expect(html).toContain(`aria-rowcount="${start / 16 + 1}"`)
  })
})

describe('the file name', () => {
  it('stays text, with a marker for each hidden character', () => {
    const html = view({ fileName: '<b>invoice</b>\u202Efdp.exe' })
    expect(html).not.toContain('<b>')
    expect(html).not.toContain('\u202E')
    expect(html).toContain('U+202E')
  })

  it('stands at the level the page needs', () => {
    expect(view({})).toMatch(/<h2\b/)
    expect(view({ level: 4 })).toMatch(/<h4\b/)
  })
})

describe('marks', () => {
  const bytes = ascii('MZ and more')

  it('adds its words to the first byte, and lists them with their place', () => {
    const html = view({ bytes, markedRanges: [{ offset: 0, length: 2, label: 'Signature of a Windows program' }] })
    expect(names(html).slice(0, 2)).toEqual(['4D, character M, offset 0x00000000, Signature of a Windows program', '5A, character Z, offset 0x00000001'])
    expect(html.match(/<td[^>]*data-marked/g)).toHaveLength(2)
    expect(seen(html)).toContain('Marked: Signature of a Windows program , 2 bytes from 0x00000000')
  })

  it('names both where two begin at the same byte', () => {
    const markedRanges = [
      { offset: 0, length: 2, label: 'First' },
      { offset: 0, length: 4, label: 'Second' },
    ]
    expect(names(view({ bytes, markedRanges }))[0]).toBe('4D, character M, offset 0x00000000, First, Second')
  })

  it('still names a mark after the bytes that are shown, without a button', () => {
    const html = view({ bytes: new Uint8Array(1000), markedRanges: [{ offset: 512, length: 1, label: 'A script' }] })
    expect(seen(html)).toContain('A script , 1 byte from 0x00000200')
    expect(html).not.toContain('<button')
    expect(html).not.toContain('data-marked')
  })

  it('marks only what is there when one goes beyond the bytes shown', () => {
    const html = view({ bytes: new Uint8Array(1000), markedRanges: [{ offset: 250, length: 100, label: 'A script' }] })
    expect(html.match(/<td[^>]*data-marked/g)).toHaveLength(6)
    expect(seen(html)).toContain('100 bytes from 0x000000FA')
    expect(html).toContain('<button')
  })

  it.each([
    ['before the file', -1, 2],
    ['after its end', 11, 1],
    ['beyond its end', 10, 2],
    ['empty', 0, 0],
    ['a part of a byte', 0.5, 1],
    ['no number', Number.NaN, 1],
  ])('leaves out a mark that is wrong (%s), and tells the developer', (_name, offset, length) => {
    const html = view({ bytes, markedRanges: [{ offset, length, label: 'Private words' }] })
    expect(html).not.toContain('Private words')
    expect(html).not.toContain('data-marked')
    expect(warn).toHaveBeenCalledOnce()
    // Neither the words nor the bytes belong in a log.
    expect(warn.mock.calls[0]?.join(' ')).not.toMatch(/Private|MZ/)
  })

  it('keeps markup and hidden characters in its words harmless', () => {
    const html = view({ bytes, markedRanges: [{ offset: 0, length: 1, label: '<b>x</b>\u202E' }] })
    expect(html).not.toMatch(/<b>|\u202E/)
    expect(names(html)[0]).toContain('[U+202E]')
  })

  it('says nothing about a file without marks', () => {
    // Only the name, the size and the bytes: no verdict, no file type.
    expect(seen(view({ bytes })).replace(/00000000.*/, '')).toBe(' invoice.pdf 11 bytes Offset 00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F Text ')
    expect(names(view({ bytes })).join()).not.toMatch(/mark|safe|program/i)
  })
})

it('passes other props on, but never children, HTML or a direction', () => {
  const props = { id: 'bytes', className: 'mt-4', children: 'no', dangerouslySetInnerHTML: { __html: '<b>no</b>' }, dir: 'rtl' }
  const html = view(props as Partial<HexViewProps>)
  expect(html).toMatch(/^<section[^>]*id="bytes"/)
  expect(html).toMatch(/^<section[^>]*class="[^"]*mt-4/)
  expect(html).not.toMatch(/<b>no|dir="rtl"/)
})
