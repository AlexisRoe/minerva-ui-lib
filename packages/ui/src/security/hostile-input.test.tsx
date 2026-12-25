import type { ComponentProps, ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest'
import { createI18n } from '../i18n/index.ts'
import { SafeLink, safeRedirectPath, UntrustedEmailAddress, UntrustedText, UntrustedUrl } from './index.ts'

/*
 * Hostile input for the exports of minerva-ui-lib/security (spec 8.2, threat model TM1 and
 * TM3). Each case is input an attacker controls: a reported email, a query parameter, an API
 * response. The spec asks for at least 40 cases; `it.each` counts each row as one.
 */

const i18n = createI18n({
  languages: ['en'],
  fallback: 'en',
  language: 'en',
  onMissingKey: (_language, namespace, key) => {
    throw new Error(`Missing translation "${namespace}:${key}".`)
  },
})

function render(element: ReactElement): string {
  return renderToStaticMarkup(<I18nextProvider i18n={i18n}>{element}</I18nextProvider>)
}

/** Every character a reader cannot see, which must never reach the page as itself. */
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029]/u

// Hostile samples used more than once. Named, so each case reads as what it is.
const RLO = '\u202E'
const PAYLOAD = 'alert(1)'
const SCRIPT = `<script>${PAYLOAD}</script>`
const IMG = `<img src=x onerror=${PAYLOAD}>`

/** A router's link, as an app would pass it to `render`. */
function RouterLink(props: ComponentProps<'a'>): ReactElement {
  return <a data-router="" {...props} />
}

describe('safeRedirectPath', () => {
  it.each([['/'], ['/reports'], ['/reports/42#top'], [`/search?q=${encodeURIComponent('a/b')}`], [`/${encodeURIComponent('✓')}`], ['/münchen'], ['/a/b/../c']])(
    'keeps the same-origin path %j',
    (input) => {
      expect(safeRedirectPath(input, '/home')).toBe(input)
    },
  )

  it.each([
    ['protocol-relative host', '//evil.example'],
    ['triple slash', '///evil.example'],
    ['slash and backslash', '/\\evil.example'],
    ['two backslashes', '\\\\evil.example'],
    ['absolute https URL', 'https://evil.example/'],
    ['upper-case scheme', 'HTTPS://evil.example/'],
    ['javascript URL', 'javascript:alert(1)'],
    ['mixed-case javascript URL', 'JaVaScRiPt:alert(1)'],
    ['data URL', `data:text/html,${SCRIPT}`],
    ['leading space', ' /reports'],
    ['relative path', 'reports'],
    ['query only', '?next=/reports'],
    ['fragment only', '#/reports'],
    ['encoded double slash', '/%2F%2Fevil.example'],
    ['encoded double slash, lower case', '/%2f%2fevil.example'],
    ['encoded slash after the first', '/%2Fevil.example'],
    ['encoded backslash', '/%5Cevil.example'],
    ['double-encoded double slash', '/%252F%252Fevil.example'],
    ['triple-encoded double slash', '/%25252F%25252Fevil.example'],
    ['malformed encoding', '/%E0%A4%A'],
    ['tab before a second slash', '/\t/evil.example'],
    ['line feed before a second slash', '/\n/evil.example'],
    ['encoded tab before a second slash', '/%09/evil.example'],
    ['encoded CRLF header injection', '/x%0D%0ASet-Cookie:%20a=b'],
    ['null character', '/reports\u0000'],
    ['empty string', ''],
  ])('falls back on %s', (_name, input) => {
    expect(safeRedirectPath(input, '/home')).toBe('/home')
  })

  // Beyond the spec's list, so accepted by the owner's decision (threat model R7). Each still
  // resolves to this origin. Threat model R7 covers the dot segments.
  it.each([
    ['a backslash in the path', '/a\\..\\..\\evil.example'],
    ['a right-to-left override', '/\u202Eelpmaxe.live//'],
    ['a zero-width space', '/\u200B/evil.example'],
    ['a dot segment to a protocol-relative path', '/.//evil.example'],
    ['a parent segment to a protocol-relative path', '/x/..//evil.example'],
    ['a very long path', `/${'a'.repeat(5000)}`],
  ])('keeps %s, which stays on this origin', (_name, input) => {
    expect(safeRedirectPath(input, '/home')).toBe(input)
    expect(new URL(input, 'https://app.example').origin).toBe('https://app.example')
  })

  it.each([[null], [undefined], [42], [{ toString: () => '/reports' }], [['/reports']]])('falls back on the non-string %j', (input) => {
    expect(safeRedirectPath(input, '/home')).toBe('/home')
  })

  it('throws when the fallback itself is unsafe, because that is a bug in the app', () => {
    expect(() => safeRedirectPath('/reports', '//evil.example')).toThrow(TypeError)
    expect(() => safeRedirectPath('/reports', 'https://evil.example')).toThrow(/not a same-origin path/)
  })
})

describe('SafeLink', () => {
  let warn: MockInstance<typeof console.warn>
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  })
  afterEach(() => {
    warn.mockRestore()
    vi.unstubAllGlobals()
  })

  it.each([
    ['same-origin path', '/reports'],
    ['mailto address', 'mailto:help@example.com'],
    ['mailto with a subject', 'mailto:help@example.com?subject=Report'],
    ['part of the same page', '#signals'],
    ['part of the same page with an encoded name', `#${encodeURIComponent('übersicht')}`],
    ['part of the same page that looks like a script', '#javascript:alert(1)'],
  ])('links a %s without adding rel', (_name, href) => {
    const html = render(<SafeLink href={href}>Help</SafeLink>)
    expect(html).toMatch(/^<a /)
    expect(html).toContain(`href="${href.replaceAll('&', '&amp;')}"`)
    expect(html).not.toContain('rel=')
    expect(warn).not.toHaveBeenCalled()
  })

  it('adds noopener noreferrer to an external https link, keeping the app rel', () => {
    const html = render(
      <SafeLink href="https://example.com/help" rel="external noopener">
        Help
      </SafeLink>,
    )
    expect(html).toContain('href="https://example.com/help"')
    expect(html).toContain('rel="external noopener noreferrer"')
  })

  // Beyond the spec's list, so linked by the owner's decision (threat model R7).
  it.each([
    ['a name before the host', 'https://example.com@evil.example/'],
    ['a name and password', 'https://user:pw@example.com/'],
  ])('links an https URL with %s, as external', (_name, href) => {
    const html = render(<SafeLink href={href}>Open</SafeLink>)
    expect(html).toMatch(/^<a /)
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('treats an https link to its own origin as internal', () => {
    vi.stubGlobal('window', { location: { origin: 'https://app.example.com' } })
    const html = render(<SafeLink href="https://app.example.com/reports">Reports</SafeLink>)
    expect(html).toContain('href="https://app.example.com/reports"')
    expect(html).not.toContain('rel=')
  })

  it('passes the checked href to the element from render', () => {
    const html = render(<SafeLink href="/reports" render={<RouterLink />} />)
    expect(html).toContain('data-router=""')
    expect(html).toContain('href="/reports"')
  })

  it('refuses a render element that brings its own href, which would replace the checked one', () => {
    const html = render(<SafeLink href="/reports" render={<RouterLink href="https://evil.example/" />} />)
    expect(html).not.toContain('evil.example')
    expect(html).toContain('data-blocked=""')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('sets its own href'))
  })

  it.each([
    ['javascript URL', 'javascript:alert(1)'],
    ['upper-case javascript URL', 'JAVASCRIPT:alert(document.domain)'],
    ['javascript URL with a leading space', ' javascript:alert(1)'],
    ['javascript URL split by a tab', 'java\tscript:alert(1)'],
    ['javascript URL with an encoded colon', 'javascript&colon;alert(1)'],
    ['vbscript URL', 'vbscript:msgbox(1)'],
    ['data URL', `data:text/html,${SCRIPT}`],
    ['blob URL', 'blob:https://example.com/0b5e'],
    ['file URL', 'file:///etc/passwd'],
    ['plain http', 'http://example.com/'],
    ['protocol-relative host', '//evil.example'],
    ['slash and backslash', '/\\evil.example'],
    ['encoded double slash', '/%2F%2Fevil.example'],
    ['relative path', 'reports'],
    ['empty string', ''],
    ['fragment without a name', '#'],
    ['fragment with a space', '#my signals'],
    ['fragment with a leading space', ' #signals'],
    ['fragment with an encoded line feed', '#a%0Ab'],
    ['fragment with a double-encoded null character', '#a%2500'],
    ['fragment with malformed encoding', '#%E0%A4%A'],
    ['fragment with a tab', '#a\tb'],
  ])('renders text, never a link, for a %s', (_name, href) => {
    const html = render(<SafeLink href={href}>Open</SafeLink>)
    expect(html).toBe('<span data-slot="safe-link" data-blocked="" class="text-foreground">Open</span>')
    expect(warn).toHaveBeenCalledOnce()
  })
})

describe('UntrustedText', () => {
  it('shows a right-to-left override in a file name as a marker, inside <bdi>', () => {
    const html = render(<UntrustedText text={`invoice${RLO}fdp.exe`} />)
    expect(html).not.toMatch(INVISIBLE)
    expect(html).toContain('<bdi>')
    expect(html).toContain('U+202E')
    expect(html).toContain('Hidden character: right-to-left override')
    expect(html).toMatch(/invoice<\/span>.*U\+202E.*fdp\.exe/s)
  })

  it.each([
    ['\u202A', 'left-to-right embedding'],
    ['\u202B', 'right-to-left embedding'],
    ['\u202C', 'end of direction change'],
    ['\u202D', 'left-to-right override'],
    ['\u2066', 'left-to-right isolate'],
    ['\u2067', 'right-to-left isolate'],
    ['\u2068', 'first strong isolate'],
    ['\u2069', 'end of isolate'],
    ['\u200E', 'left-to-right mark'],
    ['\u200F', 'right-to-left mark'],
    ['\u061C', 'Arabic letter mark'],
    ['\u200B', 'zero-width space'],
    ['\u200C', 'zero-width non-joiner'],
    ['\u200D', 'zero-width joiner'],
    ['\u2060', 'word joiner'],
    ['\uFEFF', 'zero-width no-break space'],
    ['\u00AD', 'soft hyphen'],
    ['\t', 'tab'],
    ['\n', 'line break'],
    ['\r', 'carriage return'],
    ['\u2028', 'line separator'],
    ['\u2029', 'paragraph separator'],
    ['\u0000', 'control character'],
    ['\u001B', 'control character'],
    ['\u0085', 'control character'],
    ['\u2064', 'invisible formatting character'],
    ['\u{E0069}', 'invisible formatting character'],
    ['\u3164', 'blank letter'],
    ['\u2800', 'blank letter'],
    ['\uD83D', 'broken character'],
  ])('marks %j as "%s"', (char, name) => {
    const html = render(<UntrustedText text={`pay${char}pal`} />)
    expect(html).not.toMatch(INVISIBLE)
    expect(html).toContain(`Hidden character: ${name}`)
  })

  it.each([
    ['an image with an error handler', IMG, '&lt;img src=x onerror='],
    ['a script element', SCRIPT, '&lt;script&gt;'],
    ['a fake Minerva button', '<button class="bg-primary">Release email</button>', '&lt;button class=&quot;bg-primary&quot;&gt;'],
    ['an HTML entity', 'Pay&nbsp;now &lt;b&gt;', 'Pay&amp;nbsp;now &amp;lt;b&amp;gt;'],
  ])('shows %s as text', (_name, text, escaped) => {
    const html = render(<UntrustedText text={text} />)
    expect(html).toContain(escaped)
    expect(html).not.toMatch(/<(img|script|button)\b/)
  })

  it('keeps an emoji joined by zero-width joiners whole', () => {
    const html = render(<UntrustedText text="Report from 👩‍💻" />)
    expect(html).toContain('👩‍💻')
    expect(html).not.toContain('untrusted-marker')
  })

  it('cuts long text and says so', () => {
    const html = render(<UntrustedText text={'a'.repeat(400)} />)
    expect(html).toContain('data-truncated="true"')
    expect(html).toContain('Shortened: showing 300 of 400 characters.')
    expect(html).not.toContain('a'.repeat(301))
  })

  it('cuts at a chosen length, counting an emoji as one character', () => {
    const html = render(<UntrustedText text="👩‍💻👩‍💻👩‍💻👩‍💻" maxLength={2} />)
    expect(html).toContain('Shortened: showing 2 of 4 characters.')
  })

  it('ignores children, raw HTML and dir from callers that bypass the types', () => {
    const props = { text: 'safe', children: <b>child</b>, dangerouslySetInnerHTML: { __html: '<img src=x>' }, dir: 'rtl' } as unknown as { text: string }
    const html = render(<UntrustedText {...props} />)
    expect(html).not.toContain('child')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('dir="rtl"')
    expect(html).toContain('safe')
  })

  it('shows a non-string value as text', () => {
    const html = render(<UntrustedText text={42 as unknown as string} />)
    expect(html).toContain('42')
  })
})

describe('UntrustedEmailAddress', () => {
  /** The text a reader sees, without the names the markers have for screen readers. */
  function shown(html: string): string {
    return [...html.matchAll(/<span([^>]*)>([^<]+)/g)]
      .filter(([, attributes]) => !attributes?.includes('sr-only'))
      .map(([, , text]) => text)
      .join('')
  }

  function domain(html: string): string {
    return shown(html.split('data-slot="untrusted-email-address-domain">')[1]?.split('</bdi>')[0] ?? '')
  }

  it.each([
    ['Cyrillic mixed with Latin', 'support@ex\u0430mple.com', 'xn--exmple-4nf.com'],
    ['Greek mixed with Latin', 'support@p\u03B1ypal.com', 'xn--pypal-d9d.com'],
    ['a whole-script Cyrillic look-alike', 'support@\u0430\u0440\u0440\u04CF\u0435.com', 'xn--80ak6aa92e.com'],
    ['a look-alike below another domain', 'support@p\u0430ypal.example.com', 'xn--pypal-4ve.example.com'],
    ['Punycode input', 'support@xn--pple-43d.com', 'xn--pple-43d.com'],
    ['a second @ before the real one', 'support@example.com@ex\u0430mple.com', 'xn--exmple-4nf.com'],
    ['a full-width @', `support${'\uFF20'}ex\u0430mple.com`, 'xn--exmple-4nf.com'],
  ])('shows %s in Punycode, with the note', (_name, address, expected) => {
    const html = render(<UntrustedEmailAddress address={address} />)
    expect(domain(html)).toBe(expected)
    expect(html).toContain('International address, shown in its coded form (Punycode).')
  })

  it.each([
    ['a zero-width space beside a look-alike letter', 'a@ex\u200B\u0430mple.com', /^exU\+200Bxn--.*\.com$/],
    ['a direction override', `a@${RLO}moc.elpmaxe`, /^U\+202Emoc\.elpmaxe$/],
    ['a soft hyphen the parser would drop', 'a@exam\u00ADple.com', /^examU\+00ADple\.com$/],
    ['a letter no domain may contain', 'a@ex\u0430 mple.com', /^ex\[U\+0430\] mple\.com$/],
    ['a full-width slash', 'a@ex\u0430\uFF0Fmple.com', /^ex\[U\+0430\]\[U\+FF0F\]mple\.com$/],
    ['a lone surrogate', 'a@ex\uD800mple.com', /^exU\+D800mple\.com$/],
  ])('hides nothing for %s', (_name, address, expected) => {
    const html = render(<UntrustedEmailAddress address={address} />)
    expect(domain(html)).toMatch(expected)
    expect(html).not.toMatch(/\P{ASCII}/u)
  })

  it('shows an ordinary address as it is, without a note', () => {
    const html = render(<UntrustedEmailAddress address="Help.Desk@Example.com" />)
    expect(shown(html)).toBe('Help.Desk@Example.com')
  })

  it.each([
    ['markup', `${IMG}@example.com`],
    ['a script', `a@${SCRIPT}`],
    ['nothing', ''],
    ['no @', 'example'],
  ])('renders %s as text, never as an element or a link', (_name, address) => {
    const html = render(<UntrustedEmailAddress address={address} />)
    expect(html).not.toMatch(/<(img|script|a)\b/)
  })

  it('cuts a long part before the @, says so, and keeps the domain', () => {
    const html = render(<UntrustedEmailAddress address={`${'a'.repeat(500)}@evil.example`} />)
    expect(domain(html)).toBe('evil.example')
    expect(html).toContain('Shortened: showing 200 of 501 characters.')
  })
})

describe('UntrustedUrl', () => {
  function host(html: string): string | undefined {
    return html.match(/data-slot="untrusted-url-host"[^>]*>([^<]*)</)?.[1]
  }

  it.each([['https://example.com/login'], ['javascript:alert(1)'], [`data:text/html,${SCRIPT}`]])('never renders %j as a link', (url) => {
    const html = render(<UntrustedUrl url={url} />)
    expect(html).not.toMatch(/<a\b/)
    expect(html).not.toContain('href=')
  })

  // Look-alike hosts are shown in Punycode. Judging them is the backend's job (ADR 0026).
  it.each([
    ['Cyrillic mixed with Latin', 'https://аpple.com/login', 'xn--pple-43d.com'],
    ['Greek mixed with Latin', 'https://pαypal.com/', 'xn--pypal-d9d.com'],
    ['a whole-script Cyrillic look-alike', 'https://аррӏе.com/', 'xn--80ak6aa92e.com'],
    ['a look-alike without a scheme', 'pаypal.com/signin', 'xn--pypal-4ve.com'],
    ['Punycode input', 'https://xn--pple-43d.com/', 'xn--pple-43d.com'],
  ])('shows %s in Punycode, with the note', (_name, url, expected) => {
    const html = render(<UntrustedUrl url={url} />)
    expect(host(html)).toBe(expected)
    expect(html).toContain('International address, shown in its coded form (Punycode).')
    expect(html).toContain('data-punycode="true"')
    expect(html).not.toMatch(/\P{ASCII}/u)
  })

  it('shows an ASCII host without the Punycode note', () => {
    const html = render(<UntrustedUrl url="https://paypal.com/" />)
    expect(host(html)).toBe('paypal.com')
    expect(html).not.toContain('Punycode')
  })

  it('emphasises the real host after a name before @', () => {
    const html = render(<UntrustedUrl url="https://www.paypal.com@evil.example/login" />)
    expect(host(html)).toBe('evil.example')
    expect(html).toMatch(/data-slot="untrusted-url-userinfo"[^>]*>.*www\.paypal\.com.*@<\/span>/s)
  })

  it.each([
    ['a backslash the browser reads as a slash', 'https://evil.example\\@good.example/', 'evil.example'],
    ['a hexadecimal IP address', 'http://0x7f000001/', '127.0.0.1'],
    ['upper case', 'HTTPS://EXAMPLE.COM/', 'example.com'],
    ['a trailing dot', 'https://example.com./', 'example.com.'],
  ])('shows the host the browser would visit for %s', (_name, url, expected) => {
    expect(host(render(<UntrustedUrl url={url} />))).toBe(expected)
  })

  it.each([
    ['a right-to-left override in the path', 'https://example.com/\u202Egnp.exe'],
    ['a zero-width space in the path', 'https://example.com/a\u200Bb'],
    ['markup in the path', `https://example.com/${SCRIPT}`],
  ])('shows %s without the raw characters', (_name, url) => {
    const html = render(<UntrustedUrl url={url} />)
    expect(html).not.toMatch(INVISIBLE)
    expect(html).not.toContain('<script')
  })

  const HIDDEN_NOTE = 'This address contained hidden characters. They are left out here.'

  it('says that hidden characters were left out, after the address and before the button', () => {
    const html = render(<UntrustedUrl url={'https://exam\u200Bple.com/login'} />)
    expect(host(html)).toBe('example.com')
    expect(html).not.toMatch(INVISIBLE)
    expect(html).toMatch(new RegExp(`</bdi>.*${HIDDEN_NOTE}.*Copy address`, 's'))
  })

  it('says both about a look-alike with a hidden character', () => {
    const html = render(<UntrustedUrl url={'https://p\u0430y\u00ADpal.com/'} />)
    expect(host(html)).toBe('xn--pypal-4ve.com')
    expect(html).toMatch(new RegExp(`Punycode.*${HIDDEN_NOTE}`, 's'))
  })

  it.each([
    ['an ordinary address', ' https://example.com/ '],
    ['a hidden character in the path, shown in its coded form', 'https://example.com/a\u200Bb'],
    ['text that is not an address, shown with a marker', `javascript:${PAYLOAD}\u200B`],
  ])('says nothing about hidden characters left out for %s', (_name, url) => {
    expect(render(<UntrustedUrl url={url} />)).not.toContain('left out')
  })

  it('reads a long address full of hidden characters in linear time', () => {
    const start = performance.now()
    render(<UntrustedUrl url={`https://${'@'.repeat(50_000)}exam\u2800ple.com/${'a\u200B/../'.repeat(20_000)}`} />)
    render(<UntrustedUrl url={`https://${'a\u200B.'.repeat(20_000)}example.com/`} />)
    expect(performance.now() - start).toBeLessThan(2000)
  })

  it('reads a long run of dots and punctuation in linear time (CodeQL js/polynomial-redos)', () => {
    const start = performance.now()
    render(<UntrustedUrl url={`${'!.'.repeat(50_000)}@`} />)
    expect(performance.now() - start).toBeLessThan(1000)
  })

  it('shows a non-address as marked text, without a copy button', () => {
    const html = render(<UntrustedUrl url={`javascript:alert(1)${RLO}`} />)
    expect(html).toContain('Hidden character: right-to-left override')
    expect(html).not.toContain('Copy address')
  })

  it('offers the defanged copy for an address with a host', () => {
    expect(render(<UntrustedUrl url="https://example.com/" />)).toContain('Copy address')
    expect(render(<UntrustedUrl url="https://example.com/" copyable={false} />)).not.toContain('Copy address')
  })

  it('cuts a long path but never the host', () => {
    const html = render(<UntrustedUrl url={`https://example.com/${'x'.repeat(500)}`} maxLength={50} />)
    expect(host(html)).toBe('example.com')
    expect(html).toContain('Shortened: showing 50 of 501 characters.')
  })

  it('ignores children from callers that bypass the types', () => {
    const props = { url: 'https://example.com/', children: <button type="button">x</button> } as unknown as { url: string }
    expect(render(<UntrustedUrl {...props} />)).not.toContain('<button type="button">x')
  })
})
