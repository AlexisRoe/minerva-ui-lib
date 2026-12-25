/*
 * The single source of Minerva's security headers (spec sections 8.3 and 8.4). Vite's dev and
 * preview servers use them through minerva-ui-lib/vite; a built app is static files, so the build
 * also writes them for the web server as JSON, an nginx snippet and a Caddyfile snippet, or as a
 * `_headers` file for Cloudflare.
 *
 * Plain functions without Node APIs. Every option that widens the policy is validated: the
 * configuration throws on `*`, `unsafe-*` and plain `http:` outside localhost. The profile
 * `self-contained` has nothing to widen, so it throws on every extra origin (ADR 0042).
 */

/**
 * What kind of app the headers are for. `app` is an application with sign-in, forms and an API,
 * `self-contained` a site that loads nothing from elsewhere and sends no forms, `outlook-addin` a
 * task pane inside Outlook.
 */
export type HeaderProfile = 'app' | 'self-contained' | 'outlook-addin'

/** `development` is Vite's dev server, `preview` its preview server, `production` the web server. */
export type HeaderMode = 'development' | 'preview' | 'production'

/**
 * Headers for single paths on Cloudflare: a path such as `/reports` or `/images/*`, and the
 * headers it gets on top of the security headers.
 */
export type CloudflareRules = Readonly<Record<string, Readonly<Record<string, string>>>>

/** What the headers allow beyond the strict default. Every origin you add is checked. */
export interface SecurityHeaderOptions {
  /**
   * `self-contained` is the strictest: no `data:` images, no forms, no workers, no browser feature
   * such as the camera, and no extra origins. `outlook-addin` lets Outlook frame the app and load
   * Office.js. Not tested inside Outlook yet.
   * @default 'app'
   */
  profile?: HeaderProfile | undefined
  /**
   * Which server sends the headers.
   * @default 'production'
   */
  mode?: HeaderMode | undefined
  /** Extra origins the app may call, such as its API: `https://api.example.com`. Not with `self-contained`. */
  connectSrc?: readonly string[] | undefined
  /** Extra origins images may come from. Not with `self-contained`. */
  imgSrc?: readonly string[] | undefined
  /** Origins allowed to frame the app. Self-hosted Exchange needs its own address here. Not with `self-contained`. */
  frameAncestors?: readonly string[] | undefined
  /**
   * Names of the Trusted Types policies the app may create, such as `default`. Left out,
   * `self-contained` allows none and `app` allows any name. Not with `outlook-addin`, which runs
   * without Trusted Types.
   */
  trustedTypes?: readonly string[] | undefined
  /** Development only: the per-start nonce for Vite's inline scripts and styles. */
  nonce?: string | undefined
  /** Development only: the dev server's WebSocket origins, for hot reload. */
  devSockets?: readonly string[] | undefined
}

const OUTLOOK_FRAME_ANCESTORS = ['https://outlook.office.com', 'https://outlook.office365.com', 'https://outlook.live.com']
const OFFICE_JS = 'https://appsforoffice.microsoft.com'
// What `app` and `outlook-addin` switch off.
const BASIC_FEATURES = ['camera', 'microphone', 'geolocation', 'payment', 'usb']
// Everything a self-contained site can do without. Left out on purpose, because blocking them
// changes what a page can read about the browser: `encrypted-media`, `ch-ua-*`, `midi`, `local-fonts`.
const ALL_FEATURES = [
  'accelerometer',
  'aria-notify',
  'autoplay',
  'bluetooth',
  'camera',
  'captured-surface-control',
  'compute-pressure',
  'deferred-fetch',
  'deferred-fetch-minimal',
  'digital-credentials-create',
  'digital-credentials-get',
  'display-capture',
  'focus-without-user-activation',
  'fullscreen',
  'gamepad',
  'geolocation',
  'gyroscope',
  'hid',
  'identity-credentials-get',
  'idle-detection',
  'language-detector',
  'language-model',
  'local-network',
  'local-network-access',
  'loopback-network',
  'magnetometer',
  'media-playback-while-not-visible',
  'microphone',
  'on-device-speech-recognition',
  'otp-credentials',
  'payment',
  'picture-in-picture',
  'private-state-token-issuance',
  'private-state-token-redemption',
  'publickey-credentials-create',
  'publickey-credentials-get',
  'serial',
  'speaker-selection',
  'summarizer',
  'sync-xhr',
  'translator',
  'unload',
  'usb',
  'web-app-installation',
  'xr-spatial-tracking',
]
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

// The names CSP itself allows. So no name can end the directive, or be `*` or a keyword such as
// 'allow-duplicates', which would allow more than the names listed.
function checkedPolicyNames(names: readonly string[] | undefined): string[] {
  for (const name of names ?? []) {
    if (!/^[A-Za-z0-9\-#=_/@.%]+$/.test(name))
      throw new Error(
        `minerva-ui-lib/headers: trustedTypes contains ${JSON.stringify(name)}. A policy name has only letters, digits and -#=_/@.% ` +
          'See docs/guides/deployment-headers.md.',
      )
  }
  return [...(names ?? [])]
}

function assertProfileAllows(options: SecurityHeaderOptions): void {
  if (options.profile === 'self-contained') {
    for (const option of ['connectSrc', 'imgSrc', 'frameAncestors'] as const) {
      if (options[option]?.length)
        throw new Error(
          `minerva-ui-lib/headers: the profile 'self-contained' allows no other origins, so ${option} cannot be used. ` +
            "Use the profile 'app' if the site needs them. See docs/guides/deployment-headers.md.",
        )
    }
  }
  if (options.profile === 'outlook-addin' && options.trustedTypes?.length)
    throw new Error(
      "minerva-ui-lib/headers: the profile 'outlook-addin' runs without Trusted Types, so trustedTypes has no effect. Remove it. " +
        'See docs/guides/deployment-headers.md.',
    )
}

/**
 * The Content-Security-Policy for a profile and mode. Throws when an option is unsafe, or when the
 * profile does not allow it.
 * @param options - what kind of app it is, and what it needs beyond the strict default
 */
export function contentSecurityPolicy(options: SecurityHeaderOptions = {}): string {
  const { profile = 'app', mode = 'production', nonce } = options
  const connect = checked(options.connectSrc, 'connectSrc')
  const img = checked(options.imgSrc, 'imgSrc')
  const ancestors = checked(options.frameAncestors, 'frameAncestors')
  const sockets = checked(options.devSockets, 'devSockets')
  const policyNames = checkedPolicyNames(options.trustedTypes)
  assertProfileAllows(options)
  const dev = mode === 'development'
  if (nonce !== undefined && !/^[A-Za-z0-9+/_-]{16,}={0,2}$/.test(nonce))
    throw new Error('minerva-ui-lib/headers: the nonce must be base64, at least 16 characters.')
  const nonced = dev && nonce ? [`'nonce-${nonce}'`] : []
  const addin = profile === 'outlook-addin'
  const selfContained = profile === 'self-contained'

  const directives: [string, string[]][] = [
    ['default-src', ["'none'"]],
    ['script-src', ["'self'", ...(addin ? [OFFICE_JS] : []), ...nonced]],
    ['style-src', ["'self'", ...nonced]],
    ['font-src', ["'self'"]],
    ['img-src', ["'self'", ...(selfContained ? [] : ['data:']), ...img]],
    ['connect-src', ["'self'", ...connect, ...(dev ? sockets : [])]],
    // Without this directive, workers fall back to script-src.
    ...(selfContained ? [['worker-src', ["'none'"]] satisfies [string, string[]]] : []),
    ['manifest-src', ["'self'"]],
    // Falls back to default-src as well. Named, so that nobody has to know that.
    ...(selfContained ? [['object-src', ["'none'"]] satisfies [string, string[]]] : []),
    ['base-uri', ["'none'"]],
    ['form-action', [selfContained ? "'none'" : "'self'"]],
    ['frame-ancestors', addin ? [...OUTLOOK_FRAME_ANCESTORS, ...ancestors] : ancestors.length > 0 ? ancestors : ["'none'"]],
  ]
  // Office.js does not support Trusted Types yet, so the add-in starts without them (spec 8.4).
  if (!addin) directives.push(['require-trusted-types-for', ["'script'"]])
  if (policyNames.length > 0) directives.push(['trusted-types', policyNames])
  else if (selfContained) directives.push(['trusted-types', ["'none'"]])
  return directives.map(([name, values]) => `${name} ${values.join(' ')}`).join('; ')
}

/**
 * Every security header for a profile and mode, in a stable order. Throws like
 * `contentSecurityPolicy`.
 * @param options - what kind of app it is, and what it needs beyond the strict default
 */
export function securityHeaders(options: SecurityHeaderOptions = {}): Record<string, string> {
  const { profile = 'app', mode = 'production' } = options
  const addin = profile === 'outlook-addin'
  const selfContained = profile === 'self-contained'
  const headers: Record<string, string> = { 'Content-Security-Policy': contentSecurityPolicy(options) }
  // Outlook frames the add-in, so it cannot send DENY; frame-ancestors does the job instead.
  if (!addin) headers['X-Frame-Options'] = 'DENY'
  // HSTS only from the real server: on localhost it would pin the browser to https.
  if (mode === 'production') headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains'
  headers['X-Content-Type-Options'] = 'nosniff'
  headers['Referrer-Policy'] = 'no-referrer'
  headers['Permissions-Policy'] = (selfContained ? ALL_FEATURES : BASIC_FEATURES).map((feature) => `${feature}=()`).join(', ')
  if (!addin) {
    headers['Cross-Origin-Opener-Policy'] = 'same-origin'
    // Untested inside Outlook, so the add-in leaves it out for now (spec 8.4).
    headers['Cross-Origin-Resource-Policy'] = 'same-origin'
  }
  if (selfContained) {
    headers['Origin-Agent-Cluster'] = '?1'
    headers['X-Permitted-Cross-Domain-Policies'] = 'none'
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

// Cloudflare's limits for a _headers file. It would drop what goes beyond them.
const CLOUDFLARE_MAX_RULES = 100
const CLOUDFLARE_MAX_LINE = 2000

function assertCloudflarePath(path: string): void {
  const fail: (why: string) => never = (why) => {
    throw new Error(`minerva-ui-lib/headers: the Cloudflare rule ${JSON.stringify(path)} ${why} See docs/guides/cloudflare.md.`)
  }
  if (!path.startsWith('/')) fail('must be a path that starts with /.')
  if (!/^[A-Za-z0-9\-._~!$&'()+,;=:@%/*]+$/.test(path)) fail('has a character that a path cannot have, such as a space or a line break.')
  if (path.split('*').length > 2) fail('has more than one *. Cloudflare allows one.')
}

function cloudflareLine(name: string, value: string): string {
  const fail: (why: string) => never = (why) => {
    throw new Error(`minerva-ui-lib/headers: the Cloudflare header ${JSON.stringify(name)} ${why} See docs/guides/cloudflare.md.`)
  }
  // Also refuses `! Name`, with which Cloudflare removes a header.
  if (!/^[A-Za-z0-9-]+$/.test(name)) fail('is not a header name. Use letters, digits and hyphens.')
  if (!/^[\x20-\x7e]+$/.test(value) || value.trim() === '') fail('needs a value of plain characters on one line.')
  const line = `  ${name}: ${value}`
  if (line.length > CLOUDFLARE_MAX_LINE) fail(`makes a line of ${line.length} characters. Cloudflare allows ${CLOUDFLARE_MAX_LINE}.`)
  return line
}

/**
 * The headers for Cloudflare, as a `_headers` file for the folder with the built files. Every path
 * gets the security headers. Throws when a rule repeats one of them, because Cloudflare would join
 * both values, and when a rule breaks the format or a limit of Cloudflare.
 * @param headers - from `securityHeaders`
 * @param rules - what single paths get as well, such as `{ '/reports/*': { 'Cache-Control': 'no-store' } }`
 */
export function toCloudflare(headers: Readonly<Record<string, string>>, rules: CloudflareRules = {}): string {
  const security = new Set(Object.keys(headers).map((name) => name.toLowerCase()))
  const everywhere = Object.entries(headers).map(([name, value]) => cloudflareLine(name, value))
  const blocks: string[] = []
  for (const [path, extra] of Object.entries(rules)) {
    assertCloudflarePath(path)
    const seen = new Set<string>()
    const lines: string[] = []
    for (const [name, value] of Object.entries(extra)) {
      const key = name.toLowerCase()
      if (security.has(key))
        throw new Error(
          `minerva-ui-lib/headers: the Cloudflare rule "${path}" repeats the security header ${name}. ` +
            'Change it with the profile and its options instead. See docs/guides/cloudflare.md.',
        )
      if (seen.has(key)) throw new Error(`minerva-ui-lib/headers: the Cloudflare rule "${path}" has the header ${name} twice. See docs/guides/cloudflare.md.`)
      seen.add(key)
      lines.push(cloudflareLine(name, value))
    }
    if (path === '/*') everywhere.push(...lines)
    else if (lines.length > 0) blocks.push([path, ...lines].join('\n'))
  }
  const count = blocks.length + 1
  if (count > CLOUDFLARE_MAX_RULES)
    throw new Error(
      `minerva-ui-lib/headers: ${count} Cloudflare rules, the one for the security headers included. Cloudflare allows ${CLOUDFLARE_MAX_RULES}. ` +
        'See docs/guides/cloudflare.md.',
    )
  return `# Headers from minerva-ui-lib. Written by the build, so change them there.\n${[['/*', ...everywhere].join('\n'), ...blocks].join('\n\n')}\n`
}
