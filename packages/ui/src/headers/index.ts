/*
 * The single source of Minerva's security headers (spec sections 8.3 and 8.4). Vite's dev and
 * preview servers use them through minerva-ui-lib/vite; a built app is static files, so the build
 * also writes them for the web server as JSON, an nginx snippet and a Caddyfile snippet.
 *
 * Plain functions without Node APIs. Every option that widens the policy is validated: the
 * configuration throws on `*`, `unsafe-*` and plain `http:` outside localhost.
 */

/** Where the app runs: `app` is a page of its own, `outlook-addin` a task pane inside Outlook. */
export type HeaderProfile = 'app' | 'outlook-addin'

/** `development` is Vite's dev server, `preview` its preview server, `production` the web server. */
export type HeaderMode = 'development' | 'preview' | 'production'

/** What the headers allow beyond the strict default. Every origin you add is checked. */
export interface SecurityHeaderOptions {
  /**
   * `outlook-addin` lets Outlook frame the app and load Office.js. Not tested inside Outlook yet.
   * @default 'app'
   */
  profile?: HeaderProfile | undefined
  /**
   * Which server sends the headers.
   * @default 'production'
   */
  mode?: HeaderMode | undefined
  /** Extra origins the app may call, such as its API: `https://api.example.com`. */
  connectSrc?: readonly string[] | undefined
  /** Extra origins images may come from. */
  imgSrc?: readonly string[] | undefined
  /** Origins allowed to frame the app. Self-hosted Exchange needs its own address here. */
  frameAncestors?: readonly string[] | undefined
  /** Development only: the per-start nonce for Vite's inline scripts and styles. */
  nonce?: string | undefined
  /** Development only: the dev server's WebSocket origins, for hot reload. */
  devSockets?: readonly string[] | undefined
}

const OUTLOOK_FRAME_ANCESTORS = ['https://outlook.office.com', 'https://outlook.office365.com', 'https://outlook.live.com']
const OFFICE_JS = 'https://appsforoffice.microsoft.com'
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * Accepts an origin, optionally with a path, and nothing else. Rejects wildcards, keywords such as
 * 'unsafe-inline', bare schemes such as `https:`, plain http outside localhost, and characters that
 * could end a directive or a header line.
 * @param source - the origin to check, such as `https://api.example.com`
 * @param option - the option it came from, named in the error
 */
export function assertSafeSource(source: string, option: string): void {
  const fail: (why: string) => never = (why) => {
    throw new Error(`minerva-ui-lib/headers: ${option} contains "${source}". ${why} See docs/guides/deployment-headers.md.`)
  }
  if (source.includes('*')) fail('Wildcards allow any origin. List each origin.')
  if (/unsafe-/i.test(source)) fail('unsafe-* keywords switch off the protection the policy exists for.')
  if (/[\s;,'"\\]/.test(source)) fail('A source is one origin, without spaces, quotes, commas or semicolons.')
  const url = URL.parse(source)
  if (!url || !/^[a-z][a-z0-9+.-]*:\/\/[^/]/i.test(source) || url.host === '') fail('Write a full origin, such as https://api.example.com.')
  const local = LOCAL_HOSTS.has(url.hostname)
  if (url.protocol === 'https:' || url.protocol === 'wss:') return
  if ((url.protocol === 'http:' || url.protocol === 'ws:') && local) return
  fail(url.protocol === 'http:' || url.protocol === 'ws:' ? 'Plain http is only allowed for localhost. Use https.' : 'Only https and wss origins are allowed.')
}

function checked(list: readonly string[] | undefined, option: string): string[] {
  for (const source of list ?? []) assertSafeSource(source, option)
  return [...(list ?? [])]
}

/**
 * The Content-Security-Policy for a profile and mode.
 * @param options - where the app runs, and which extra origins it needs
 */
export function contentSecurityPolicy(options: SecurityHeaderOptions = {}): string {
  const { profile = 'app', mode = 'production', nonce } = options
  const connect = checked(options.connectSrc, 'connectSrc')
  const img = checked(options.imgSrc, 'imgSrc')
  const ancestors = checked(options.frameAncestors, 'frameAncestors')
  const sockets = checked(options.devSockets, 'devSockets')
  const dev = mode === 'development'
  if (nonce !== undefined && !/^[A-Za-z0-9+/_-]{16,}={0,2}$/.test(nonce))
    throw new Error('minerva-ui-lib/headers: the nonce must be base64, at least 16 characters.')
  const nonced = dev && nonce ? [`'nonce-${nonce}'`] : []
  const addin = profile === 'outlook-addin'

  const directives: [string, string[]][] = [
    ['default-src', ["'none'"]],
    ['script-src', ["'self'", ...(addin ? [OFFICE_JS] : []), ...nonced]],
    ['style-src', ["'self'", ...nonced]],
    ['font-src', ["'self'"]],
    ['img-src', ["'self'", 'data:', ...img]],
    ['connect-src', ["'self'", ...connect, ...(dev ? sockets : [])]],
    ['manifest-src', ["'self'"]],
    ['base-uri', ["'none'"]],
    ['form-action', ["'self'"]],
    ['frame-ancestors', addin ? [...OUTLOOK_FRAME_ANCESTORS, ...ancestors] : ancestors.length > 0 ? ancestors : ["'none'"]],
  ]
  // Office.js does not support Trusted Types yet, so the add-in starts without them (spec 8.4).
  if (!addin) directives.push(['require-trusted-types-for', ["'script'"]])
  return directives.map(([name, values]) => `${name} ${values.join(' ')}`).join('; ')
}

/**
 * Every security header for a profile and mode, in a stable order.
 * @param options - where the app runs, and which extra origins it needs
 */
export function securityHeaders(options: SecurityHeaderOptions = {}): Record<string, string> {
  const { profile = 'app', mode = 'production' } = options
  const addin = profile === 'outlook-addin'
  const headers: Record<string, string> = { 'Content-Security-Policy': contentSecurityPolicy(options) }
  // Outlook frames the add-in, so it cannot send DENY; frame-ancestors does the job instead.
  if (!addin) headers['X-Frame-Options'] = 'DENY'
  // HSTS only from the real server: on localhost it would pin the browser to https.
  if (mode === 'production') headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains'
  headers['X-Content-Type-Options'] = 'nosniff'
  headers['Referrer-Policy'] = 'no-referrer'
  headers['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  if (!addin) {
    headers['Cross-Origin-Opener-Policy'] = 'same-origin'
    // Untested inside Outlook, so the add-in leaves it out for now (spec 8.4).
    headers['Cross-Origin-Resource-Policy'] = 'same-origin'
  }
  return headers
}

/**
 * The headers as JSON, for a server you configure with a script: `security-headers.json`.
 * @param headers - from `securityHeaders`
 */
export function toJson(headers: Readonly<Record<string, string>>): string {
  return `${JSON.stringify(headers, null, 2)}\n`
}

/**
 * The headers for nginx: `include` the snippet in a `server` or `location` block.
 * @param headers - from `securityHeaders`
 */
export function toNginx(headers: Readonly<Record<string, string>>): string {
  const lines = Object.entries(headers).map(([name, value]) => `add_header ${name} "${value}" always;`)
  return `# Security headers from minerva-ui-lib. Include this in a server or location block.\n${lines.join('\n')}\n`
}

/**
 * The headers for Caddy: `import minerva_security_headers` inside a site block.
 * @param headers - from `securityHeaders`
 */
export function toCaddyfile(headers: Readonly<Record<string, string>>): string {
  const lines = Object.entries(headers).map(([name, value]) => `\t\t${name} "${value}"`)
  return `# Security headers from minerva-ui-lib. Use: import minerva_security_headers\n(minerva_security_headers) {\n\theader {\n${lines.join('\n')}\n\t}\n}\n`
}
