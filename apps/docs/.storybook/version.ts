import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../', import.meta.url))

/** What this site was built from. */
export interface Build {
  /** The version of the package. */
  readonly version: string
  /** The short commit, or nothing outside a git checkout. */
  readonly commit?: string | undefined
  /** Whether the package is exactly this version, and not already further. */
  readonly released: boolean
}

/** The line in the sidebar, such as "0.4.0 · Unreleased · 1a2b3c4". */
export function describeBuild({ version, commit, released }: Build): string {
  return [version, released ? undefined : 'Unreleased', commit].filter((part) => part !== undefined).join(' · ')
}

function git(...args: string[]): string | undefined {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return undefined
  }
}

/**
 * Reads the version and the commit. Cloudflare builds before the tag of a release exists, so tags
 * don't count: a version is released when it has release notes and the package did not change since.
 */
export function readBuild(): Build {
  const { version } = JSON.parse(readFileSync(`${root}packages/ui/package.json`, 'utf8')) as { version: string }
  const notes = `docs/releases/v${version}.md`
  const written = existsSync(root + notes) ? git('log', '-1', '--format=%H', '--', notes) : undefined
  return {
    version,
    commit: git('rev-parse', '--short=7', 'HEAD'),
    released: Boolean(written) && git('diff', '--quiet', written ?? '', 'HEAD', '--', 'packages/ui') !== undefined,
  }
}
