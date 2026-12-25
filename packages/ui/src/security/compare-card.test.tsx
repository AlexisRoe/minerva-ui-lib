import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { CompareCard, type CompareCardParts, type CompareCardProps, CompareCards, UntrustedEmailAddress, UntrustedUrl } from './index.ts'

/*
 * CompareCard shows text an attacker wrote twice: whole, and in parts. The parts must never say less
 * than the whole does. The samples are those of hostile-input.test.tsx.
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

let warn: MockInstance<typeof console.warn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  warn.mockRestore()
})

const INVISIBLE = /[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029]/u
const RLO = '\u202E'
const HEBREW = String.fromCodePoint(0x5d0, 0x5d1)
const FULL_WIDTH_AT = '\uFF20'
/** One emoji of two, held together by a zero-width joiner. */
const JOINED = ['👩', '💻'].join('\u200D')
const PAYLOAD = 'alert(1)'
const IMG = `<img src=x onerror=${PAYLOAD}>`
const SCRIPT = `<script>${PAYLOAD}</script>`

const ENTITIES: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&amp;': '&' }

/** What a reader sees: the text behind each tag, without the names of markers and the notes. */
const seen = (html: string): string =>
  [...(html.split(/<span data-slot="untrusted-(?:email-address|url)-note"/)[0] ?? '').matchAll(/(<[^>]*>)([^<]*)/g)]
    .map(([, tag, text]) => (tag?.includes('sr-only') ? '' : (text ?? '')))
    .join('')
    .replace(/&(?:lt|gt|quot|amp|#x27);/g, (entity) => ENTITIES[entity] ?? entity)

/** The text of each part. Empty if the card shows no split. */
const split = (html: string): string[] => [...html.matchAll(/<dd[^>]*>(.*?)<\/dd>/gs)].map(([, inner]) => seen(inner ?? ''))

const card = (props: Omit<CompareCardProps, 'title'>): string => render(<CompareCard title="The copy" {...props} />)

/** Two parts, the second with the emphasis. */
const two = (before: string, domain: string): CompareCardParts => [
  { label: 'Can be anything', text: before },
  { label: 'The domain', text: domain, emphasis: true },
]

describe('CompareCard', () => {
  it('shows the whole address and its parts', () => {
    const html = card({ value: 'service@northwind.parcels.example', parts: two('service@northwind.', 'parcels.example') })
    expect(html).toContain('data-slot="untrusted-email-address"')
    expect(split(html)).toEqual(['service@northwind.', 'parcels.example'])
    expect(warn).not.toHaveBeenCalled()
  })

  it('names each part before its text, in one description list', () => {
    const html = card({ value: 'service@northwind.parcels.example', parts: two('service@northwind.', 'parcels.example') })
    const list = /<dl[^>]*>(.*)<\/dl>/s.exec(html)?.[1] ?? ''
    expect(list.replace(/<(\/?\w+)[^>]*>/g, '<$1>').replaceAll(/<\/?(?:span|bdi)>/g, '')).toBe(
      '<div><dt>Can be anything</dt><dd>service@northwind.</dd></div><div><dt>The domain</dt><dd>parcels.example</dd></div>',
    )
  })

  it('names the card after its title, as a heading of the wanted level', () => {
    const parts = two('a@', 'b.example')
    expect(card({ value: 'a@b.example', parts })).toMatch(/^<section[^>]* aria-labelledby="([^"]+)".*<h2[^>]* id="\1"[^>]*>The copy<\/h2>/s)
    expect(card({ value: 'a@b.example', parts, level: 4 })).toContain('</h4>')
  })

  it('marks exactly one part, wherever it stands', () => {
    const html = card({
      kind: 'url',
      value: 'https://northwind.parcels.example/login',
      parts: [
        { label: 'Can be anything', text: 'https://northwind.' },
        { label: 'The domain', text: 'parcels.example', emphasis: true },
        { label: 'The page', text: '/login' },
      ],
    })
    expect(html).toContain('data-slot="untrusted-url"')
    expect(split(html)).toEqual(['https://northwind.', 'parcels.example', '/login'])
    expect(html.match(/data-emphasis/g)).toHaveLength(1)
    expect(html).toMatch(/data-emphasis="true".*parcels\.example/s)
    expect(html).not.toMatch(/<button|<a\b/)
  })

  it('splits a web address without the slash the browser adds', () => {
    expect(split(card({ kind: 'url', value: 'https://parcels.example', parts: two('https://', 'parcels.example') }))).toEqual(['https://', 'parcels.example'])
  })

  const value = 'service@northwind.parcels.example'
  const [before, domain] = two('service@northwind.', 'parcels.example') as [object, object]
  it.each<[string, unknown]>([
    ['parts that say another domain', two('service@', 'northwind.example')],
    ['a part that is missing', two('service@', 'parcels.example')],
    ['parts in another order', [domain, before]],
    ['capitals that differ', two('Service@northwind.', 'parcels.example')],
    ['a hidden character only a part has', two('service@northwind.\u200B', 'parcels.example')],
    ['no emphasis', [before, { ...domain, emphasis: false }]],
    ['two emphases', [{ ...before, emphasis: true }, domain]],
    ['an emphasis that is not true', [before, { ...domain, emphasis: 'false' }]],
    ['an empty part', [{ label: 'Nothing', text: '' }, before, domain]],
    ['a part without a name', [{ ...before, label: ' ' }, domain]],
    ['a name that is no text', [{ ...before, label: {} }, domain]],
    ['a text that is no text', [{ ...before, text: ['service@northwind.'] }, domain]],
    ['a missing entry', [null, before, domain]],
    ['no parts', []],
    ['no list', undefined],
  ])('shows the address without the split for %s', (_name, parts) => {
    const html = card({ value, parts: parts as CompareCardParts })
    expect(html).not.toContain('<dl')
    expect(html).toContain('parcels.example')
    expect(seen(html)).toBe(`The copy${value}`)
    expect(warn).toHaveBeenCalledOnce()
    expect(warn.mock.calls[0]?.[0]).not.toContain('parcels')
  })

  it('has a type that allows exactly one emphasis', () => {
    const plain = { label: 'Can be anything', text: 'a@' }
    const marked = { label: 'The domain', text: 'b.example', emphasis: true } as const
    const allowed: CompareCardParts[] = [
      [marked, plain],
      [plain, plain, marked, plain],
    ]
    // @ts-expect-error -- none
    const none: CompareCardParts = [plain, plain]
    // @ts-expect-error -- two
    const both: CompareCardParts = [marked, marked]
    expect([...allowed, none, both]).toHaveLength(4)
  })

  it('ignores children and raw HTML from callers that bypass the types', () => {
    const html = card({ value, parts: [before, domain], children: <b>child</b>, dangerouslySetInnerHTML: { __html: IMG }, dir: 'rtl' } as never)
    expect(html).not.toMatch(/child|<img|dir="rtl"/)
  })

  it('shows a value that is no text, without the split', () => {
    expect(seen(card({ value: 42 as unknown as string, parts: two('4', '2') }))).toBe('The copy42')
  })
})

describe('CompareCard with hostile text', () => {
  it.each([
    ['a look-alike letter', 'support@', 'ex\u0430mple.com', 'xn--exmple-4nf.com'],
    ['a whole-script look-alike', 'support@mail.', '\u0430\u0440\u0440\u04CF\u0435.com', 'xn--80ak6aa92e.com'],
    ['a letter no domain may contain', 'a@', 'ex\u0430 mple.com', 'ex[U+0430] mple.com'],
    ['a hidden character at the border', 'a@northwind.', '\u200Bparcels.example', 'U+200Bparcels.example'],
    ['a right-to-left override at the border', 'a@northwind.', `${RLO}elpmaxe.slecrap`, 'U+202Eelpmaxe.slecrap'],
  ])('shows %s in a part as the whole address does', (_name, start, end, expected) => {
    const html = card({ value: start + end, parts: two(start, end) })
    expect(split(html)).toEqual([start, expected])
    expect(html).not.toMatch(/\P{ASCII}/u)
  })

  it('shows a look-alike in a web address in its coded form in the part too', () => {
    const html = card({ kind: 'url', value: 'https://mail.p\u0430ypal.com/', parts: two('https://mail.', 'p\u0430ypal.com/') })
    expect(split(html)).toEqual(['https://mail.', 'xn--pypal-4ve.com/'])
    expect(html).not.toMatch(/\P{ASCII}/u)
  })

  it.each([
    ['inside a look-alike label, which has one coded form', 'a@ex\u0430m', 'ple.com'],
    ['inside a letter and its accent', 'e', '\u0301va@parcels.example'],
    ['inside an emoji', '👩', '\u200D💻@parcels.example'],
    ['inside a surrogate pair', '\uD83D', '\uDE00@parcels.example'],
  ])('shows no split %s', (_name, start, end) => {
    const html = card({ value: start + end, parts: two(start, end) })
    expect(html).not.toContain('<dl')
  })

  it.each([
    ['a host the browser reads differently', 'https://evil.example\\@', 'good.example/'],
    ['a number for a host', 'http://', '0x7f000001/'],
    ['a hidden character the browser drops', 'https://north\u200B', 'wind.example/'],
    ['text that is no web address', 'javascript:', 'alert(1)'],
  ])('shows no split of a web address for %s', (_name, start, end) => {
    expect(card({ kind: 'url', value: start + end, parts: two(start, end) })).not.toContain('<dl')
  })

  it('says that hidden characters were left out of a web address, and shows no split', () => {
    const domain = ['north', 'wind.example/'].join('\u200B')
    const html = card({ kind: 'url', value: `https://${domain}`, parts: two('https://', domain) })
    expect(html).toContain('This address contained hidden characters. They are left out here.')
    expect(html).not.toContain('<dl')
    expect(seen(html)).toBe('The copyhttps://northwind.example/')
  })

  it('keeps right-to-left letters before the @ from moving the domain in a part', () => {
    const html = card({ value: '\u05D0\u05D1@mail.parcels.example', parts: two('\u05D0\u05D1@mail.', 'parcels.example') })
    // Two isolated pieces, in one that reads left to right.
    expect(html).toMatch(/<dl dir="ltr"/)
    expect(html).toMatch(
      /<bdi dir="ltr"><span data-slot="untrusted-text"[^>]*><bdi><span>\u05D0\u05D1@<\/span><\/bdi><\/span><span data-slot="untrusted-text"[^>]*><bdi><span>mail\.<\/span>/,
    )
  })

  // Every sample, cut at every place. Whatever the border hits, the parts show what the whole shows.
  it.each<['email' | 'url', string]>([
    ['email', `${IMG}@example.com`],
    ['email', `a@${SCRIPT}`],
    ['email', '<button class="bg-primary">Release email</button>@parcels.example'],
    ['email', 'support@example.com@ex\u0430mple.com'],
    ['email', `support${FULL_WIDTH_AT}ex\u0430mple.com`],
    ['email', 'support@p\u03B1ypal.com'],
    ['email', 'support@xn--pple-43d.com'],
    ['email', 'a@ex\u200B\u0430mple.com'],
    ['email', 'a@ex\u0430\uFF0Fmple.com'],
    ['email', 'a@exam\u00ADple.com'],
    ['email', 'a@ex\uD800mple.com'],
    ['email', `a${RLO}b\u2066c\u200Dd\u0000e\nf\u3164g\u2028@${RLO}moc.elpmaxe`],
    ['email', `${JOINED}e\u0301${HEBREW}@parcels.example`],
    ['email', 'example'],
    ['url', 'https://\u0430\u0440\u0440\u04CF\u0435.com/login'],
    ['url', 'p\u0430ypal.com/signin'],
    ['url', 'https://www.paypal.com@evil.example/login'],
    ['url', 'https://evil.example\\@good.example/'],
    ['url', 'HTTPS://EXAMPLE.COM/'],
    ['url', ' https://example.com/ '],
    ['url', 'https://example.com:443/'],
    ['url', 'https://example.com:8443/a/../b'],
    ['url', `https://example.com/${RLO}gnp.exe`],
    ['url', 'https://exam\u200Bple.com/a\u200Bb'],
    ['url', `https://example.com/${SCRIPT}`],
    ['url', `javascript:alert(1)${RLO}`],
    ['url', 'https://example.com/?a=1&b=%2F#c'],
  ])('never shows less in the parts than in the whole: %s %j', (kind, value) => {
    const whole = seen(render(kind === 'url' ? <UntrustedUrl url={value} copyable={false} /> : <UntrustedEmailAddress address={value} />))
    let splits = 0
    for (let at = 1; at < value.length; at += 1) {
      const html = card({ kind, value, parts: two(value.slice(0, at), value.slice(at)) })
      expect(html).not.toMatch(INVISIBLE_EXCEPT_JOINED_EMOJI)
      expect(html).not.toMatch(/<(?:img|script|button|a)\b/)
      const shown = split(html)
      if (shown.length === 0) continue
      splits += 1
      expect(shown.join('')).toBe(whole)
    }
    // Not one of them passes for want of a split. A web address often has none, because the browser rewrites it.
    if (kind === 'email') expect(splits).toBeGreaterThan(0)
  })

  it('shows no split where the part before the @ is too long to show whole', () => {
    const html = card({ value: `${'a'.repeat(500)}@evil.example`, parts: two(`${'a'.repeat(500)}@`, 'evil.example') })
    expect(html).not.toContain('<dl')
    expect(html).toContain('evil.example')
    expect(html).toContain('Shortened: showing 200 of 501 characters.')
  })

  it('never cuts a domain, however long it is', () => {
    const long = `${'northwind.'.repeat(60)}parcels.example`
    expect(split(card({ value: `a@${long}`, parts: two('a@', long) }))).toEqual(['a@', long])
    const host = `${'northwind.'.repeat(20)}`
    const html = card({ kind: 'url', value: `https://${host}parcels.example/`, parts: two(`https://${host}`, 'parcels.example/') })
    expect(split(html)).toEqual([`https://${host}`, 'parcels.example/'])
  })

  it('cuts a long path in its part and says so, but not the host before it', () => {
    const path = `/${'x'.repeat(500)}`
    const html = card({ kind: 'url', value: `https://parcels.example${path}`, parts: two('https://', `parcels.example${path}`) })
    expect(split(html)[1]).toBe(`parcels.example/${'x'.repeat(199)}… Shortened: showing 215 of 516 characters.`)
  })

  it('reads a very long address in linear time', () => {
    const start = performance.now()
    card({ value: `${'!.'.repeat(50_000)}@`, parts: two('!.'.repeat(50_000), '@') })
    card({ kind: 'url', value: `https://parcels.example/${'!.'.repeat(50_000)}`, parts: two('https://', `parcels.example/${'!.'.repeat(50_000)}`) })
    expect(performance.now() - start).toBeLessThan(2000)
  })
})

/** A joiner between two pictographs is part of an emoji, which `UntrustedText` keeps whole. */
const INVISIBLE_EXCEPT_JOINED_EMOJI = new RegExp(`(?!(?<=\\p{Extended_Pictographic})\\u200D(?=\\p{Extended_Pictographic}))${INVISIBLE.source}`, 'u')

describe('CompareCards', () => {
  it('holds the cards in the order they are written', () => {
    const html = render(
      <CompareCards className="mt-4">
        <CompareCard title="The real one" value="service@mail.northwind.example" parts={two('service@mail.', 'northwind.example')} />
        <CompareCard title="The copy" value="service@northwind.parcels.example" parts={two('service@northwind.', 'parcels.example')} />
      </CompareCards>,
    )
    expect(html).toMatch(/^<div data-slot="compare-cards" class="[^"]*mt-4/)
    expect([...html.matchAll(/<h2[^>]*>([^<]+)/g)].map(([, title]) => title)).toEqual(['The real one', 'The copy'])
  })
})
