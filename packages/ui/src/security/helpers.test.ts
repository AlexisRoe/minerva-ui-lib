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
