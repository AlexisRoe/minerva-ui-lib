import { describe, expect, it } from 'vitest'
import { assertSafeSource, contentSecurityPolicy, securityHeaders, toCaddyfile, toJson, toNginx } from './index.ts'

// Spec section 8.3, word for word apart from the separators.
const SPEC_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "require-trusted-types-for 'script'",
].join('; ')

describe('contentSecurityPolicy', () => {
  it('is the production policy from spec 8.3 by default', () => {
    expect(contentSecurityPolicy()).toBe(SPEC_POLICY)
  })

  it('adds extra origins to connect-src and img-src only', () => {
    const policy = contentSecurityPolicy({ connectSrc: ['https://api.example.com'], imgSrc: ['https://img.example.com'] })
    expect(policy).toContain("connect-src 'self' https://api.example.com;")
    expect(policy).toContain("img-src 'self' data: https://img.example.com;")
    expect(policy).toContain("script-src 'self';")
  })

  it('adds the nonce and dev sockets only in development', () => {
    const nonce = 'n'.repeat(24)
    const devSockets = ['ws://localhost:5173']
    const dev = contentSecurityPolicy({ mode: 'development', nonce, devSockets })
    expect(dev).toContain(`script-src 'self' 'nonce-${nonce}';`)
    expect(dev).toContain(`style-src 'self' 'nonce-${nonce}';`)
    expect(dev).toContain("connect-src 'self' ws://localhost:5173;")
    expect(dev).toContain("require-trusted-types-for 'script'")
    expect(contentSecurityPolicy({ mode: 'preview', nonce, devSockets })).toBe(SPEC_POLICY)
  })

  it('rejects a nonce that could break out of the policy', () => {
    expect(() => contentSecurityPolicy({ mode: 'development', nonce: "x'; script-src *" })).toThrow(/nonce/)
  })

  it('lets Outlook frame the add-in and load Office.js, without Trusted Types', () => {
    const policy = contentSecurityPolicy({ profile: 'outlook-addin', frameAncestors: ['https://mail.example.com'] })
    expect(policy).toContain('frame-ancestors https://outlook.office.com https://outlook.office365.com https://outlook.live.com https://mail.example.com')
    expect(policy).toContain("script-src 'self' https://appsforoffice.microsoft.com;")
    expect(policy).not.toContain('require-trusted-types-for')
  })
})

describe('assertSafeSource', () => {
  const rejected = [
    '*',
    'https://*.example.com',
    "'unsafe-inline'",
    'unsafe-eval',
    "'wasm-unsafe-eval'",
    'http://api.example.com',
    'ws://api.example.com',
    'https:',
    'data:',
    'blob:',
    'javascript:alert(1)',
    'https://example.com; script-src *',
    'https://example.com\r\nSet-Cookie: a=b',
    'https://example.com https://evil.example',
    "'self'",
    'example.com',
    'ftp://example.com',
  ]
  for (const source of rejected) {
    it(`rejects ${JSON.stringify(source)}`, () => {
      expect(() => assertSafeSource(source, 'connectSrc')).toThrow(/minerva-ui-lib\/headers: connectSrc/)
    })
  }

  const accepted = [
    'https://api.example.com',
    'https://api.example.com:8443/v1',
    'wss://live.example.com',
    'http://localhost:3000',
    'http://127.0.0.1:8080',
    'ws://localhost:5173',
  ]
  for (const source of accepted) {
    it(`accepts ${source}`, () => {
      expect(() => assertSafeSource(source, 'connectSrc')).not.toThrow()
    })
  }

  it('validates every list', () => {
    expect(() => securityHeaders({ imgSrc: ['*'] })).toThrow(/imgSrc/)
    expect(() => securityHeaders({ frameAncestors: ['http://example.com'] })).toThrow(/frameAncestors/)
  })
})

describe('securityHeaders', () => {
  it('sends the spec 8.4 table for the app profile', () => {
    expect(securityHeaders()).toEqual({
      'Content-Security-Policy': SPEC_POLICY,
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
    })
  })

  it('sends HSTS only from the real server', () => {
    expect(securityHeaders({ mode: 'preview' })).not.toHaveProperty('Strict-Transport-Security')
    expect(securityHeaders({ mode: 'development' })).not.toHaveProperty('Strict-Transport-Security')
  })

  it('omits the headers that would stop Outlook from framing the add-in', () => {
    const headers = securityHeaders({ profile: 'outlook-addin' })
    expect(headers).not.toHaveProperty('X-Frame-Options')
    expect(headers).not.toHaveProperty('Cross-Origin-Opener-Policy')
    expect(headers).not.toHaveProperty('Cross-Origin-Resource-Policy')
    expect(headers['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains')
  })
})

describe('deploy files', () => {
  const headers = securityHeaders()

  it('JSON round-trips', () => {
    expect(JSON.parse(toJson(headers))).toEqual(headers)
  })

  it('nginx sends every header, also on error pages', () => {
    const lines = toNginx(headers)
      .split('\n')
      .filter((l) => l.startsWith('add_header'))
    expect(lines).toHaveLength(Object.keys(headers).length)
    expect(lines[0]).toBe(`add_header Content-Security-Policy "${SPEC_POLICY}" always;`)
    for (const line of lines) expect(line).toMatch(/ always;$/)
  })

  it('Caddyfile is an importable snippet', () => {
    const caddy = toCaddyfile(headers)
    expect(caddy).toContain('(minerva_security_headers) {')
    expect(caddy).toContain(`\t\tX-Frame-Options "DENY"`)
  })
})
