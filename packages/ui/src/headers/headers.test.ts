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

// The strictest profile, written out in full, so that every change to it shows up here.
const SELF_CONTAINED_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "worker-src 'none'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "require-trusted-types-for 'script'",
  "trusted-types 'none'",
].join('; ')

const SELF_CONTAINED_PERMISSIONS =
  'accelerometer=(), aria-notify=(), autoplay=(), bluetooth=(), camera=(), captured-surface-control=(), compute-pressure=(), deferred-fetch=(), deferred-fetch-minimal=(), digital-credentials-create=(), digital-credentials-get=(), display-capture=(), focus-without-user-activation=(), fullscreen=(), gamepad=(), geolocation=(), gyroscope=(), hid=(), identity-credentials-get=(), idle-detection=(), language-detector=(), language-model=(), local-network=(), local-network-access=(), loopback-network=(), magnetometer=(), media-playback-while-not-visible=(), microphone=(), on-device-speech-recognition=(), otp-credentials=(), payment=(), picture-in-picture=(), private-state-token-issuance=(), private-state-token-redemption=(), publickey-credentials-create=(), publickey-credentials-get=(), serial=(), speaker-selection=(), summarizer=(), sync-xhr=(), translator=(), unload=(), usb=(), web-app-installation=(), xr-spatial-tracking=()'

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

describe('the self-contained profile', () => {
  it('sends exactly these headers', () => {
    expect(securityHeaders({ profile: 'self-contained' })).toEqual({
      'Content-Security-Policy': SELF_CONTAINED_POLICY,
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': SELF_CONTAINED_PERMISSIONS,
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Origin-Agent-Cluster': '?1',
      'X-Permitted-Cross-Domain-Policies': 'none',
    })
  })

  it('switches off 45 browser features, each once', () => {
    const features = SELF_CONTAINED_PERMISSIONS.split(', ')
    expect(features).toHaveLength(45)
    expect(new Set(features).size).toBe(45)
  })

  it('differs in development only by the nonce, the dev sockets and HSTS', () => {
    const nonce = 'n'.repeat(24)
    const dev = securityHeaders({ profile: 'self-contained', mode: 'development', nonce, devSockets: ['ws://localhost:5173'] })
    expect(dev['Content-Security-Policy']).toBe(
      SELF_CONTAINED_POLICY.replace("script-src 'self'", `script-src 'self' 'nonce-${nonce}'`)
        .replace("style-src 'self'", `style-src 'self' 'nonce-${nonce}'`)
        .replace("connect-src 'self'", "connect-src 'self' ws://localhost:5173"),
    )
    expect(dev).not.toHaveProperty('Strict-Transport-Security')
  })

  it.each(['connectSrc', 'imgSrc', 'frameAncestors'] as const)('refuses %s and names the profile app', (option) => {
    const options = { profile: 'self-contained', [option]: ['https://api.example.com'] } as const
    const message = `the profile 'self-contained' allows no other origins, so ${option} cannot be used. Use the profile 'app'`
    expect(() => contentSecurityPolicy(options)).toThrow(message)
    expect(() => securityHeaders(options)).toThrow(message)
  })

  it('accepts an empty list, which allows nothing more', () => {
    expect(contentSecurityPolicy({ profile: 'self-contained', connectSrc: [], imgSrc: [], frameAncestors: [], trustedTypes: [] })).toBe(SELF_CONTAINED_POLICY)
  })
})

describe('trustedTypes', () => {
  it('allows only the listed policy names', () => {
    expect(contentSecurityPolicy({ profile: 'self-contained', trustedTypes: ['default'] })).toBe(
      SELF_CONTAINED_POLICY.replace("trusted-types 'none'", 'trusted-types default'),
    )
    expect(contentSecurityPolicy({ trustedTypes: ['default', 'dompurify'] })).toBe(`${SPEC_POLICY}; trusted-types default dompurify`)
  })

  it('leaves the app profile as it was when no name is given', () => {
    expect(contentSecurityPolicy({ trustedTypes: [] })).toBe(SPEC_POLICY)
  })

  it('accepts every character a policy name may have', () => {
    expect(contentSecurityPolicy({ trustedTypes: ['aZ09-#=_/@.%'] })).toContain('; trusted-types aZ09-#=_/@.%')
  })

  it.each([
    '',
    ' ',
    '*',
    'app*',
    "'none'",
    "'allow-duplicates'",
    '"default"',
    'two names',
    'default; script-src *',
    'default,other',
    'default\n',
    'default\r\nSet-Cookie: a=b',
    'default\u0000',
    'd\u00e9faut',
    '\u202edefault',
  ])('refuses the name %j', (name) => {
    for (const profile of ['app', 'self-contained'] as const) {
      expect(() => contentSecurityPolicy({ profile, trustedTypes: ['default', name] })).toThrow(/minerva-ui-lib\/headers: trustedTypes contains/)
    }
  })

  it('refuses names for the Outlook add-in, which runs without Trusted Types', () => {
    expect(() => contentSecurityPolicy({ profile: 'outlook-addin', trustedTypes: ['default'] })).toThrow(/'outlook-addin' runs without Trusted Types/)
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

  it('sends the add-in the same policy and headers as before the self-contained profile', () => {
    expect(securityHeaders({ profile: 'outlook-addin' })).toEqual({
      'Content-Security-Policy':
        "default-src 'none'; script-src 'self' https://appsforoffice.microsoft.com; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors https://outlook.office.com https://outlook.office365.com https://outlook.live.com",
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    })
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
