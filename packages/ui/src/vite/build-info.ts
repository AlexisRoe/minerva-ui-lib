import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import type { BuildInfo } from '../hooks/use-build-info.ts'

/** What `useBuildInfo` may tell every visitor about the build. */
export interface BuildInfoOptions {
  /**
   * The address of the source code, for a link to the commit: `https://github.com/example/app`.
   * It starts with `https:` and holds no user name, password or token. `/commit/` and the commit
   * are added to it, as GitHub does. Left out, there is no link.
   */
  repository?: string | undefined
}

/** Where the values come from. */
export interface BuildInfoSources {
  /** The environment variables. Only the two that name a commit are read. */
  environment: Readonly<Record<string, string | undefined>>
  /** The text of the app's `package.json`. */
  packageJson: string | undefined
  /** The time of the build. */
  now: Date
  /** Asks git, only if the environment names no commit. */
  readCommit: () => string | undefined
  /** The address of the source code. */
  repository: string | undefined
}

const UNKNOWN = 'unknown'
const SHORT_COMMIT = 7
/* Cloudflare Workers Builds, then GitHub Actions. */
const COMMIT_VARIABLES = ['WORKERS_CI_COMMIT_SHA', 'GITHUB_SHA']
/* SHA-1 has 40 characters, SHA-256 has 64. */
const COMMIT = /^[0-9a-f]{7,64}$/
const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const GIT_TIMEOUT_MS = 5000

function shortCommit(value: string | undefined): string | undefined {
  const commit = value?.trim().toLowerCase() ?? ''
  return COMMIT.test(commit) ? commit.slice(0, SHORT_COMMIT) : undefined
}

function versionOf(packageJson: string | undefined): string {
  try {
    const version = (JSON.parse(packageJson ?? '') as { version?: unknown } | null)?.version
    return typeof version === 'string' && VERSION.test(version) ? version : UNKNOWN
  } catch {
    return UNKNOWN
  }
}

/**
 * The address of a repository, ready for `/commit/…`, or `null` if a link to it would not be safe.
 * A user name or a token in it would reach every visitor, so such an address is refused too.
 * @param value - the address from the app's settings
 */
export function repositoryAddress(value: string): string | null {
  const url = URL.parse(value)
  if (url?.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null
  const path = url.pathname.replace(/\/$/, '').replace(/\.git$/, '')
  return path === '' ? null : url.origin + path
}

/**
 * Checks every value, because files and environment variables can hold anything. What is missing or
 * wrong becomes `unknown`, so a build never fails over it.
 * @param sources - where the values come from
 */
export function resolveBuildInfo({ environment, packageJson, now, readCommit, repository }: BuildInfoSources): BuildInfo {
  const named = COMMIT_VARIABLES.map((name) => shortCommit(environment[name])).find((commit) => commit !== undefined)
  const commit = named ?? shortCommit(readCommit())
  const address = repository === undefined ? null : repositoryAddress(repository)
  const time = Number.isNaN(now.getTime()) ? undefined : now.toISOString()
  return {
    version: versionOf(packageJson),
    commit: commit ?? UNKNOWN,
    commitUrl: commit && address ? `${address}/commit/${commit}` : null,
    builtAt: time ? `${time.slice(0, 10)} ${time.slice(11, 16)} UTC` : UNKNOWN,
  }
}

/**
 * The commit that is checked out, or nothing without git or a checkout.
 * @param folder - the folder of the app
 */
export function readGitCommit(folder: string): string | undefined {
  try {
    // Fixed words and no shell, so nothing from outside can become a command.
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: GIT_TIMEOUT_MS })
  } catch {
    return
  }
}

function readPackageJson(folder: string): string | undefined {
  try {
    return readFileSync(resolve(folder, 'package.json'), 'utf8')
  } catch {
    return
  }
}

/**
 * Hands the build to `useBuildInfo`. Without options it hands over `null`, so the hook never looks
 * for a value on the page, where somebody else could have put one.
 * @param options - the app's option `buildInfo`
 */
export function buildInfoPlugin(options: BuildInfoOptions | undefined): Plugin {
  return {
    name: 'minerva:build-info',
    config(config) {
      const root = resolve(config.root ?? process.cwd())
      const info = options
        ? resolveBuildInfo({
            environment: process.env,
            packageJson: readPackageJson(root),
            now: new Date(),
            readCommit: () => readGitCommit(root),
            repository: options.repository,
          })
        : null
      return { define: { __MINERVA_BUILD_INFO__: JSON.stringify(info) } }
    },
    configResolved(config) {
      if (options?.repository === undefined || repositoryAddress(options.repository)) return
      // Without the address, because it may hold a token and logs are kept.
      config.logger.warn(
        'minerva-ui-lib/vite: buildInfo.repository is not used, so there is no link to the commit. ' +
          'It has to be an address such as https://github.com/example/app, that starts with https: and holds no user name, token, ? or #.',
      )
    },
  }
}
