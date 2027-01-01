import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { HexTable } from './hex-table.tsx'
import { HexView, type HexViewProps } from './index.ts'

/*
 * HexView shows the bytes of a file an attacker sent. What needs a real page (keys, the mouse,
 * copying, the width) is in tests/browser/hex-view.test.tsx.
 */

type Language = 'de' | 'en' | 'es' | 'fr' | 'nl' | 'pt'
const translate = (language: Language) =>
  createI18n({
    languages: ['en', 'de', 'es', 'fr', 'nl', 'pt'],
    fallback: 'en',
    language,
    onMissingKey: (_language, namespace, key) => {
      throw new Error(`Missing translation "${namespace}:${key}".`)
    },
  })
const render = (element: ReactElement, language: Language = 'en'): string =>
  renderToStaticMarkup(<I18nextProvider i18n={translate(language)}>{element}</I18nextProvider>)
type Given = Partial<Omit<HexViewProps, 'bytes' | 'source'>> & { bytes?: Uint8Array }
const view = (props: Given): string => render(<HexView fileName="invoice.pdf" bytes={new Uint8Array()} {...props} />)
const PAYLOAD = 'alert(1)'
const IMG = `<img src=x onerror=${PAYLOAD}>`
const ascii = (text: string): Uint8Array => new TextEncoder().encode(text)
const names = (html: string): string[] => [...html.matchAll(/role="gridcell"[^>]*aria-label="([^"]*)"/g)].map(([, name]) => name ?? '')
/** What people see, without the elements. */
const seen = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')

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
    expect(view({ bytes: ascii('http://example.com') })).not.toMatch(/style=|blob:|href=|src=/)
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
    const html = render(<HexTable bytes={ascii('MZ')} length={2} place={{ start, at: start, chosen: false }} size={start + 2} labelledBy="title" />)
    expect(names(html)).toEqual(['4D, character M, offset 0x140000000', '5A, character Z, offset 0x140000001'])
    expect(html).toContain(`aria-rowindex="${start / 16 + 1}"`)
    expect(html).toContain(`aria-rowcount="${start / 16 + 1}"`)
  })
})

describe('pages', () => {
  const source = (size?: number): HexViewProps => ({ fileName: 'invoice.pdf', source: { size, read: () => new Promise(() => undefined) } })

  it('has the way to the others only if there are any', () => {
    expect(view({ bytes: new Uint8Array(256) })).not.toContain('<button')
    const html = view({ bytes: new Uint8Array(257) })
    expect(html).toContain('aria-label="Go to previous page"')
    expect(html).toContain('aria-label="Go to next page"')
    expect(html).toContain('Go to offset')
  })

  it('starts at the row with a wanted offset, and says where that is', () => {
    const html = view({ bytes: new Uint8Array(1000), scrollToOffset: 300 })
    expect(seen(html)).toContain('1 kB, bytes 288 to 543 shown')
    expect(html).toMatch(/aria-rowindex="19"/)
    // Nothing is chosen by the view itself.
    expect(html).not.toContain('aria-selected="true"')
  })

  it.each([
    [999, '999 bytes'],
    [999_949, '999.9 kB'],
    [999_950, '1 MB'],
    [1_000_000, '1 MB'],
    [999_949_999, '999.9 MB'],
    [999_950_000, '1 GB'],
  ])('rounds a size of %i bytes to %s', (size, text) => {
    expect(seen(render(<HexView {...source(size)} />))).toContain(` ${text}`)
  })

  it.each(['de', 'es', 'nl', 'pt'] as const)('rounds a size in the language %s too', (language) => {
    expect(seen(render(<HexView {...source(999_949)} />, language))).toMatch(/ 999,9\skB/)
    expect(seen(render(<HexView {...source(999_950)} />, language))).toMatch(/ 1\sMB/)
  })

  it('has as many bytes as the app wants', () => {
    expect(names(view({ bytes: new Uint8Array(2000), pageSize: 512 }))).toHaveLength(512)
  })

  it.each([0, 8, 100, 1040, Number.NaN, 256.5])('refuses a page of %d bytes', (pageSize) => {
    expect(() => view({ bytes: new Uint8Array(1), pageSize })).toThrow('HexView: `pageSize` has to be a multiple of 16, from 16 to 1024')
  })

  it('has empty rows until the bytes are there', () => {
    const html = render(<HexView {...source(40)} />)
    expect(names(html)).toHaveLength(40)
    expect(names(html)[1]).toBe('Loading, offset 0x00000001')
    expect(html).toContain('aria-busy="true"')
    expect(seen(html)).not.toContain('shown')
  })

  it('does not claim a number of rows if the size is unknown', () => {
    const html = render(<HexView {...source()} />)
    expect(html).toContain('aria-rowcount="-1"')
    expect(names(html)).toHaveLength(256)
  })

  it('knows an empty file from its size', () => {
    expect(seen(render(<HexView {...source(0)} />))).toContain('0 bytes This file is empty.')
  })

  it.each([-1, 1.5, Number.NaN, '40'])('refuses the size %j', (size) => {
    expect(() => render(<HexView {...source(size as number)} />)).toThrow('HexView: `source.size` has to be a whole number')
  })

  it('takes either bytes or a source', () => {
    const both = { ...source(1), bytes: new Uint8Array(1) } as unknown as HexViewProps
    expect(() => render(<HexView {...both} />)).toThrow('HexView: give it `bytes` or `source`')
    expect(() => render(<HexView {...({ fileName: 'a' } as HexViewProps)} />)).toThrow(TypeError)
  })
})

describe('marked ranges', () => {
  const bytes = ascii('%PDF-1.7')
  const signature = { offset: 0, length: 5, label: 'File signature' }
  const marked = (html: string): string[] =>
    [...html.matchAll(/<(td|span)[^>]*data-offset="(\d+)"[^>]*data-marked="true"/g)].map(([, side, at]) => `${side} ${at}`)
  const list = (html: string): string[] =>
    [...(html.match(/data-slot="hex-view-marks".*?<\/ul>/s)?.[0] ?? '').matchAll(/<li.*?<\/li>/gs)].map(([item]) => seen(item).trim())

  it('marks both columns and names the label after value and place', () => {
    const html = view({ bytes, markedRanges: [signature] })
    expect(marked(html)).toEqual([0, 1, 2, 3, 4].map((at) => `td ${at}`).concat([0, 1, 2, 3, 4].map((at) => `span ${at}`)))
    expect(names(html)[4]).toBe('2D, character -, offset 0x00000004, File signature')
    expect(names(html)[5]).toBe('31, character 1, offset 0x00000005')
  })

  it('says above the table what is marked, and where', () => {
    const html = view({ bytes, markedRanges: [signature, { offset: 7, length: 1, label: 'Version' }] })
    expect(list(html)).toEqual(['File signature , offset 0x00000000 to 0x00000004', 'Version , offset 0x00000007'])
    expect(html.indexOf('hex-view-marks')).toBeLessThan(html.indexOf('hex-view-table'))
    // Not read out by itself.
    expect(html.match(/role="status".*/s)?.[0]).not.toContain('File signature')
  })

  it('names every range of a byte, and the same label once', () => {
    const html = view({
      bytes,
      markedRanges: [signature, { offset: 1, length: 3, label: 'Name of the format' }, { offset: 2, length: 4, label: 'File signature' }],
    })
    expect(names(html)[2]).toBe('44, character D, offset 0x00000002, File signature, Name of the format')
    expect(list(html)).toHaveLength(3)
  })

  it('marks the bytes of a source while they load, and nothing in an empty file', () => {
    const read = () => new Promise<Uint8Array>(() => undefined)
    const html = render(<HexView fileName="a" source={{ size: 40, read }} markedRanges={[signature]} />)
    expect(names(html)[0]).toBe('Loading, offset 0x00000000, File signature')
    expect(list(html)).toHaveLength(1)
    expect(view({ markedRanges: [signature] })).not.toContain('hex-view-marks')
  })

  it('has nothing of it without ranges', () => {
    const plain = view({ bytes })
    expect(plain).not.toMatch(/data-marked|hex-view-marks/)
    expect(view({ bytes, markedRanges: [] })).toBe(plain)
    expect(view({ bytes, markedRanges: [{ ...signature, length: 0 }] })).toBe(plain)
  })

  it('has the words in every language', () => {
    expect(list(render(<HexView fileName="a" bytes={bytes} markedRanges={[signature]} />, 'de'))).toEqual(['File signature , Offset 0x00000000 bis 0x00000004'])
    expect(list(render(<HexView fileName="a" bytes={bytes} markedRanges={[signature]} />, 'es'))).toEqual(['File signature , posición 0x00000000 a 0x00000004'])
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

describe('no verdict', () => {
  const bytes = ascii('MZ and more')

  it('says nothing about what kind of file it is', () => {
    // Only the name, the size and the bytes: no verdict, no file type.
    expect(seen(view({ bytes })).replace(/00000000.*/, '')).toBe(' invoice.pdf 11 bytes Offset 00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F Text ')
    expect(names(view({ bytes })).join()).not.toMatch(/mark|safe|program/i)
  })
})

it('passes other props on, but never children, HTML or a direction', () => {
  const props = { id: 'bytes', className: 'mt-4', children: 'no', dangerouslySetInnerHTML: { __html: '<b>no</b>' }, dir: 'rtl' }
  const html = view(props as Given)
  expect(html).toMatch(/^<section[^>]*id="bytes"/)
  expect(html).toMatch(/^<section[^>]*class="[^"]*mt-4/)
  expect(html).not.toMatch(/<b>no|dir="rtl"/)
})
