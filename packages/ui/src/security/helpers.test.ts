import { describe, expect, it } from 'vitest'
import { codePointLabel, hiddenName, shorten, tokenize } from './characters.ts'
import { checkLinkTarget, isSafePath } from './paths.ts'
import { analyseUrl } from './url.ts'

// Unit tests for the internal helpers. The hostile inputs for the four public exports are in
// hostile-input.test.tsx (spec 8.2).

describe('hiddenName', () => {
  it('names bidirectional, zero-width and control characters', () => {
    expect(hiddenName('\u202E', 'a', 'b')).toBe('rlo')
    expect(hiddenName('\u2067', undefined, undefined)).toBe('rli')
    expect(hiddenName('\u200B', 'a', 'b')).toBe('zwsp')
    expect(hiddenName('\n', 'a', 'b')).toBe('lineBreak')
    expect(hiddenName('\u0007', 'a', 'b')).toBe('control')
    expect(hiddenName('\u0085', 'a', 'b')).toBe('control')
    expect(hiddenName('\u2063', 'a', 'b')).toBe('format')
    expect(hiddenName('\u{E0041}', 'a', 'b')).toBe('format')
    expect(hiddenName('\u3164', 'a', 'b')).toBe('blank')
    expect(hiddenName('\uD800', 'a', 'b')).toBe('invalid')
  })

  it('leaves visible characters and the joiner inside an emoji alone', () => {
    expect(hiddenName('a', undefined, undefined)).toBeUndefined()
    expect(hiddenName(' ', 'a', 'b')).toBeUndefined()
    expect(hiddenName('\uFE0F', '❤', undefined)).toBeUndefined()
    expect(hiddenName('\u200D', '👩', '💻')).toBeUndefined()
    expect(hiddenName('\u200D', 'a', '💻')).toBe('zwj')
    expect(hiddenName('', undefined, undefined)).toBeUndefined()
  })
})

describe('tokenize and shorten', () => {
  it('splits text around hidden characters with their offsets', () => {
    expect(tokenize('ab\u202Ecd')).toEqual([
      { kind: 'text', offset: 0, value: 'ab' },
      { kind: 'hidden', offset: 2, value: '\u202E', name: 'rlo' },
      { kind: 'text', offset: 3, value: 'cd' },
    ])
    expect(tokenize('')).toEqual([])
    expect(tokenize('\u200B')).toEqual([{ kind: 'hidden', offset: 0, value: '\u200B', name: 'zwsp' }])
  })

  it('labels code points in the U+ form', () => {
    expect(codePointLabel('\u202E')).toBe('U+202E')
    expect(codePointLabel('\t')).toBe('U+0009')
    expect(codePointLabel('\u{E0041}')).toBe('U+E0041')
  })

  it('counts and cuts by grapheme, never inside an emoji or accent', () => {
    expect(shorten('abcdef', 3)).toEqual({ text: 'abc', total: 6, shown: 3, truncated: true })
    expect(shorten('abc', 3)).toEqual({ text: 'abc', total: 3, shown: 3, truncated: false })
    expect(shorten('👩‍💻👩‍💻👩‍💻', 2).text).toBe('👩‍💻👩‍💻')
    expect(shorten('e\u0301e\u0301', 1).text).toBe('e\u0301')
    expect(shorten('abc', Number.NaN)).toEqual({ text: '', total: 3, shown: 0, truncated: true })
  })
})

describe('analyseUrl', () => {
  it('splits a URL into the parts a browser would use', () => {
    expect(analyseUrl('HTTPS://User:Pw@Example.COM:8443/a/../b?q=1#f').parts).toEqual({
      scheme: 'https:',
      userinfo: 'User:Pw',
      host: 'example.com',
      port: '8443',
      rest: '/b?q=1#f',
    })
  })

  it('reads an address written without a scheme', () => {
    const { parts, defanged } = analyseUrl('www.example.com')
    expect(parts).toEqual({ scheme: '', userinfo: '', host: 'www.example.com', port: '', rest: '' })
    expect(defanged).toBe('www[.]example[.]com')
    expect(analyseUrl('example.com/login').parts?.rest).toBe('/login')
  })

  it('has no parts for text that is not an address with a host', () => {
    for (const input of [
      'javascript:alert(1)',
      'not a url',
      'data:text/html,<b>x</b>',
      'mailto:a@example.com',
      'file:///etc/passwd',
      'http://[::1',
      'a.b:99999',
    ]) {
      expect(analyseUrl(input).parts).toBeUndefined()
    }
  })

  it('defangs each scheme it knows', () => {
    expect(analyseUrl('ftp://files.example.com/x').defanged).toBe('fxp://files[.]example[.]com/x')
    expect(analyseUrl('wss://example.com').defanged).toBe('wxss://example[.]com/')
    expect(analyseUrl('http://a@example.com').defanged).toBe('hxxp://a[@]example[.]com/')
  })
})

describe('analyseUrl on hidden characters it leaves out', () => {
  const DROPPED_IN_A_HOST = ['\u00AD', '\u200B', '\u2060', '\uFEFF', '\uFE0F', '\u{E0100}', '\u3164']
  const DROPPED_ANYWHERE = ['\t', '\n', '\r']
  const ZWSP = '\u200B'
  /** Two Hindi letters held together by a joiner that the domain keeps. */
  const JOINED = String.fromCodePoint(0x915, 0x94d, 0x200d, 0x937)

  it.each([...DROPPED_IN_A_HOST, ...DROPPED_ANYWHERE])('reports %j in the domain, and shows the domain as before', (char) => {
    for (const input of [
      `https://exam${char}ple.com/`,
      `https://${char}example.com/`,
      `https://example.com${char}/`,
      `https://a@exam${char}ple.com:8443/`,
      `HTTPS:\\\\exam${char}ple.com/`,
    ]) {
      const { parts, hiddenLeftOut } = analyseUrl(input)
      expect(parts?.host).toBe('example.com')
      expect(hiddenLeftOut).toBe(true)
    }
  })

  it.each(DROPPED_IN_A_HOST)('reports %j in a domain without a scheme, or leaves the text to its markers', (char) => {
    const { parts, hiddenLeftOut } = analyseUrl(`exam${char}ple.com`)
    // JavaScript takes U+FEFF for white space, so there it is no address.
    expect(parts?.host).toBe(char === '\uFEFF' ? undefined : 'example.com')
    expect(hiddenLeftOut).toBe(char !== '\uFEFF')
  })

  it.each(DROPPED_ANYWHERE)('reports %j wherever it stands', (char) => {
    for (const input of [
      `ht${char}tps://example.com/`,
      `https:/${char}/example.com/`,
      `https://us${char}er@example.com/`,
      `https://example.com:84${char}43/`,
      `https://example.com/a${char}b`,
      `https://example.com/?a${char}b`,
      `https://example.com/#a${char}b`,
      `example.com/a${char}b`,
    ]) {
      expect(analyseUrl(input).parts?.host).toBe('example.com')
      expect(analyseUrl(input).hiddenLeftOut).toBe(true)
    }
  })

  it.each([
    ['beside a look-alike letter', 'https://ex\u0430m\u200Bple.com/'],
    ['in its encoded form in the domain', 'https://exam%E2%80%8Bple.com/'],
    ['beside a joiner the domain needs', `https://${JOINED}${ZWSP}.com/`],
    ['in a folder the browser leaves out', 'https://example.com/a\u200B/../b\u200B'],
    ['before the address', '\uFEFFhttps://example.com/'],
    ['after the address, among spaces', 'https://example.com/ \uFEFF '],
    ['as a control character before the address', '\u0001https://example.com/'],
    ['as a control character after the address', 'https://example.com/a\u0000 '],
  ])('reports one %s', (_name, input) => {
    expect(analyseUrl(input).parts).toBeDefined()
    expect(analyseUrl(input).hiddenLeftOut).toBe(true)
  })

  it.each([
    ['an ordinary address', 'https://example.com:8443/a/../b?q=%20#f'],
    ['one without a scheme', 'example.com/login'],
    ['one the browser rewrites', 'HTTPS:\\\\user@EXAMPLE.com:443\\a'],
    ['an international one', 'https://m\u00FCnchen.example/stra\u00DFe'],
    ['an ideographic full stop', `https://m\u00FCnchen${'\u3002'}example/`],
    ['a joiner that a domain needs, kept in its coded form', `https://${JOINED}.com/`],
    ['a blank letter kept in the coded form', 'https://exam\u2800ple.com/'],
    ['an emoji with its variation selector', 'https://\u2764\uFE0F.example/'],
    ['spaces and line breaks around it', ' \r\n\t\u00A0https://example.com/a\u2028\n '],
    ['hidden characters shown in their coded form', `https://u${ZWSP}v@example.com/a${ZWSP}\uFE0F?b\u202E#c\u00AD`],
    ['a broken character shown in its coded form', 'https://example.com/a\uD800'],
    ['a malformed encoding', 'https://example.com/%E0%A4%A/%zz'],
    ['text that is not an address, shown with markers', `javascript:alert(1)${ZWSP}\n`],
    ['nothing', ''],
  ])('reports nothing for %s', (_name, input) => {
    expect(analyseUrl(input).hiddenLeftOut).toBe(false)
  })
})

describe('isSafePath and checkLinkTarget', () => {
  it('refuses inputs that are not text, malformed or encoded too deep', () => {
    expect(isSafePath(42)).toBe(false)
    expect(isSafePath('')).toBe(false)
    expect(isSafePath('/%E0%A4%A')).toBe(false)
    expect(isSafePath(`/${'%25'.repeat(7)}41`)).toBe(false)
  })

  it('treats https links as external unless they match the origin', () => {
    expect(checkLinkTarget('https://app.example.com/x', 'https://app.example.com')).toEqual({
      kind: 'https',
      href: 'https://app.example.com/x',
      external: false,
    })
    expect(checkLinkTarget('https://other.example.com/', 'https://app.example.com')?.external).toBe(true)
    expect(checkLinkTarget('https://other.example.com/', undefined)?.external).toBe(true)
    expect(checkLinkTarget('mailto:help@example.com', undefined)).toEqual({ kind: 'mailto', href: 'mailto:help@example.com', external: false })
    expect(checkLinkTarget('#signals', undefined)).toEqual({ kind: 'fragment', href: '#signals', external: false })
    expect(checkLinkTarget(`#${'%25'.repeat(7)}41`, undefined)).toBeUndefined()
    expect(checkLinkTarget('https://', undefined)).toBeUndefined()
    expect(checkLinkTarget(undefined, undefined)).toBeUndefined()
  })
})
