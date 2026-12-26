import { randomBytes } from 'node:crypto'
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, mergeConfig, type Plugin, type PluginOption, type UserConfig } from 'vite'
import {
  type CloudflareRules,
  type HeaderProfile,
  type SecurityHeaderOptions,
  securityHeaders,
  toCaddyfile,
  toCloudflare,
  toJson,
  toNginx,
} from '../headers/index.ts'
import { DEDUPE } from '../lib/dedupe.ts'
import { type BuildInfoOptions, buildInfoPlugin } from './build-info.ts'

export type { BuildInfoOptions } from './build-info.ts'

/** What an app on Cloudflare may add to its headers. */
export interface CloudflareOptions {
  /**
   * Headers for single paths, on top of the security headers: `{ '/reports/*': { 'Cache-Control': 'no-store' } }`.
   * A rule cannot repeat a security header.
   */
  rules?: CloudflareRules | undefined
}

/** What an app may change about the build and its security headers. */
export interface MinervaConfigOptions {
  /**
   * What kind of app it is: an application, a site that needs nothing from elsewhere, or a task
   * pane inside Outlook. `self-contained` has the strictest headers and refuses extra origins.
   * @default 'app'
   */
  profile?: HeaderProfile | undefined
  /** Extra origins the app may call, such as its API. Not with `self-contained`. */
  connectSrc?: readonly string[] | undefined
  /** Extra origins images may come from. Not with `self-contained`. */
  imgSrc?: readonly string[] | undefined
  /** Origins allowed to frame the app (the Outlook add-in on self-hosted Exchange). Not with `self-contained`. */
  frameAncestors?: readonly string[] | undefined
  /**
   * Names of the Trusted Types policies the app may create, such as `default`. Left out,
   * `self-contained` allows none and `app` allows any name. Not with `outlook-addin`.
   */
  trustedTypes?: readonly string[] | undefined
  /**
   * For an app that Cloudflare serves as static files. The build then writes `_headers` into the
   * build folder, and an `.assetsignore` that keeps source maps from being published. `{}` is
   * enough. Left out, the build writes neither.
   */
  cloudflare?: CloudflareOptions | undefined
  /**
   * Records the version from `package.json`, the short commit and the time of the build for
   * `useBuildInfo`. Every visitor can read them, and an attacker learns the exact version too.
   * `{}` is enough; `repository` adds a link to the commit. Left out, nothing is recorded.
   */
  buildInfo?: BuildInfoOptions | undefined
  /** Merged last. A warning names any setting that weakens a security header or inlines assets. */
  overrides?: UserConfig | undefined
}

const SECRET_WORDS = ['SECRET', 'TOKEN', 'PASSWORD', 'PRIVATE']
const DEFAULT_PORT = 5173
const DEPLOY_DIR = 'dist-headers'
const SOURCE_MAPS = '*.map'
// Longer than this, and a browser that met a missing file stays broken for the rest of the visit.
const LONG_LIFETIME_SECONDS = 3600

/**
 * Variable names that would put a secret into the bundle: everything with the prefix ships.
 * @param names - the names of all environment variables
 * @param prefixes - the prefixes Vite puts into the bundle
 */
export function findSecretEnvNames(names: Iterable<string>, prefixes: readonly string[] = ['VITE_']): string[] {
  return [...names].filter((name) => prefixes.some((p) => name.startsWith(p)) && SECRET_WORDS.some((w) => name.toUpperCase().includes(w))).sort()
}

/**
 * Settings that weaken what `defineMinervaConfig` sets up.
 * @param overrides - the app's own Vite settings
 * @param profile - the app's profile. `self-contained` sends more headers that can be weakened
 */
export function findWeakeningOverrides(overrides: UserConfig | undefined, profile: HeaderProfile = 'app'): string[] {
  if (!overrides) return []
  const found: string[] = []
  const names = Object.keys(securityHeaders({ mode: 'preview', profile: profile === 'self-contained' ? profile : 'app' }))
  const inline = overrides.build?.assetsInlineLimit
  if (inline !== undefined && inline !== 0) found.push('build.assetsInlineLimit (inlined assets need data: or blob: in the policy)')
  for (const server of ['server', 'preview'] as const) {
    const headers = overrides[server]?.headers
    if (!headers) continue
    for (const name of names) {
      const key = Object.keys(headers).find((k) => k.toLowerCase() === name.toLowerCase())
      if (key !== undefined) found.push(`${server}.headers['${key}']`)
    }
  }
  if (overrides.html?.cspNonce !== undefined) found.push('html.cspNonce (a fixed nonce is no protection)')
  // The library's own value. Only this machine can reach it.
  if (![undefined, 'localhost'].includes(overrides.server?.host as string | undefined))
    found.push('server.host (the dev server is reachable from other machines)')
  return found
}

/**
 * Paths of rules that let browsers keep build files for long. Cloudflare sends such a header also
 * when a file is missing, for example during a deploy, and the browser then keeps the wrong answer.
 * @param rules - the app's rules for Cloudflare
 * @param assetsDir - the folder of the build files, as in Vite's `build.assetsDir`
 */
export function findLongLivedAssetRules(rules: CloudflareRules | undefined, assetsDir = 'assets'): string[] {
  const assets = `/${assetsDir}/`
  return Object.entries(rules ?? {})
    .filter(([path]) => path.startsWith(assets) || (path.includes('*') && assets.startsWith(path.slice(0, path.indexOf('*')))))
    .filter(([, headers]) =>
      Object.entries(headers).some(([name, value]) => {
        if (name.toLowerCase() !== 'cache-control') return false
        const ages = [...value.matchAll(/max-?age\s*=\s*"?(\d+)/gi)].map((match) => Number(match[1]))
        return /\bimmutable\b/i.test(value) || ages.some((age) => age > LONG_LIFETIME_SECONDS)
      }),
    )
    .map(([path]) => path)
}

/** Keeps source maps out of the upload, and leaves what the app ignores itself. */
function ignoreSourceMaps(file: string): void {
  // Read and extend through one handle, so the file cannot change between the two.
  const handle = openSync(file, 'a+')
  try {
    const existing = readFileSync(handle, 'utf8')
    if (existing.split(/\r?\n/).includes(SOURCE_MAPS)) return
    appendFileSync(handle, `${existing === '' || existing.endsWith('\n') ? '' : '\n'}${SOURCE_MAPS}\n`)
  } finally {
    closeSync(handle)
  }
}

function securityPlugin(options: MinervaConfigOptions): Plugin {
  const base: SecurityHeaderOptions = {
    profile: options.profile,
    connectSrc: options.connectSrc,
    imgSrc: options.imgSrc,
    frameAncestors: options.frameAncestors,
    trustedTypes: options.trustedTypes,
  }
  const { cloudflare } = options
  // Validate at once, so a bad origin or rule fails before any server starts.
  const production = securityHeaders({ ...base, mode: 'production' })
  const cloudflareFile = cloudflare ? toCloudflare(production, cloudflare.rules) : undefined
  let root = process.cwd()
  let outDir = 'dist'

  return {
    name: 'minerva:security',
    // For `doctor`, which sees only the finished configuration.
    api: { profile: options.profile },
    config(config, env) {
      const envDir = config.envDir === false ? undefined : resolve(config.root ?? process.cwd(), config.envDir ?? '')
      const prefixes = [config.envPrefix ?? 'VITE_'].flat()
      const names = new Set([...Object.keys(envDir ? loadEnv(env.mode, envDir, prefixes) : {}), ...Object.keys(process.env)])
      const secrets = findSecretEnvNames(names, prefixes)
      if (secrets.length > 0) {
        throw new Error(
          `minerva-ui-lib/vite: ${secrets.join(', ')} would be built into the JavaScript that every visitor downloads. ` +
            'Keep secrets on the server and remove the prefix. See docs/guides/security.md.',
        )
      }

      if (env.command === 'serve' && !env.isPreview) {
        // A new nonce on every start of the dev server (spec 8.3, "Development").
        const nonce = randomBytes(18).toString('base64')
        const port = config.server?.port ?? DEFAULT_PORT
        const hmr = config.server?.hmr
        const socketPort = typeof hmr === 'object' && hmr.clientPort ? hmr.clientPort : port
        const devSockets = [`ws://localhost:${socketPort}`, `ws://127.0.0.1:${socketPort}`]
        return { html: { cspNonce: nonce }, server: { headers: securityHeaders({ ...base, mode: 'development', nonce, devSockets }) } }
      }
      return { preview: { headers: securityHeaders({ ...base, mode: 'preview' }) } }
    },
    configResolved(config) {
      root = config.root
      outDir = resolve(root, config.build.outDir)
      if (cloudflareFile === undefined || config.command !== 'build') return
      if (config.publicDir && existsSync(resolve(config.publicDir, '_headers'))) {
        throw new Error(
          'minerva-ui-lib/vite: public/_headers exists, and the option `cloudflare` writes the same file. ' +
            'Move its rules to `cloudflare.rules` and delete it. See docs/guides/cloudflare.md.',
        )
      }
      for (const path of findLongLivedAssetRules(cloudflare?.rules, config.build.assetsDir)) {
        config.logger.warn(
          `minerva-ui-lib/vite: the Cloudflare rule "${path}" lets browsers keep build files for long. Cloudflare sends it also when a file is missing, ` +
            'for example during a deploy, and the browser then keeps the missing file. Leave the rule out. See docs/guides/cloudflare.md.',
        )
      }
    },
    closeBundle() {
      // A built app is static files: the web server sends these (spec 8.4). Outside the public folder.
      const dir = resolve(root, DEPLOY_DIR)
      mkdirSync(dir, { recursive: true })
      writeFileSync(resolve(dir, 'security-headers.json'), toJson(production))
      writeFileSync(resolve(dir, 'nginx.conf'), toNginx(production))
      writeFileSync(resolve(dir, 'Caddyfile'), toCaddyfile(production))
      if (cloudflareFile === undefined) return
      // Cloudflare reads these two from the folder it publishes, and does not publish them.
      mkdirSync(outDir, { recursive: true })
      writeFileSync(resolve(outDir, '_headers'), cloudflareFile)
      ignoreSourceMaps(resolve(outDir, '.assetsignore'))
    },
  }
}

/**
 * The Vite configuration for a Minerva app: React, Tailwind, the security headers
 * for dev and preview, deploy header files on build (for Cloudflare too, with `cloudflare`), no inlined assets, hidden source maps, one
 * copy of each shared library, and a build that fails on secrets in `VITE_` variables.
 * @param options - extra origins, and the app's own Vite settings
 */
export function defineMinervaConfig(options: MinervaConfigOptions = {}): UserConfig {
  const plugins: PluginOption[] = [react(), tailwindcss(), securityPlugin(options), buildInfoPlugin(options.buildInfo)]
  const config: UserConfig = {
    plugins,
    resolve: { dedupe: DEDUPE },
    server: { host: 'localhost', port: DEFAULT_PORT, strictPort: true },
    preview: { host: 'localhost', strictPort: true },
    build: { assetsInlineLimit: 0, sourcemap: 'hidden' },
  }
  for (const setting of findWeakeningOverrides(options.overrides, options.profile)) {
    console.warn(`minerva-ui-lib/vite: overrides change ${setting}. This weakens a security setting. See docs/guides/security.md.`)
  }
  return options.overrides ? mergeConfig(config, options.overrides) : config
}
