/** Which build is running. */
export interface BuildInfo {
  /** The version from the `package.json` of the app, or `unknown`. */
  version: string
  /** The first seven characters of the commit, or `unknown`. */
  commit: string
  /** The page of the commit, or `null` without a known commit or a repository. */
  commitUrl: string | null
  /** When it was built, such as `2026-12-06 20:31 UTC`, or `unknown`. */
  builtAt: string
}

/* `defineMinervaConfig` puts the values here, or `null`. Without it, as in a test, there is no such name. */
declare const __MINERVA_BUILD_INFO__: BuildInfo | null

const UNKNOWN: BuildInfo = { version: 'unknown', commit: 'unknown', commitUrl: null, builtAt: 'unknown' }

/**
 * Tells which build of the app is running, so that support doesn't have to ask. The values come
 * from the option `buildInfo` of `defineMinervaConfig`, and never change while the page is open.
 * @returns the build. Without the option everything is `unknown`.
 */
export function useBuildInfo(): Readonly<BuildInfo> {
  return typeof __MINERVA_BUILD_INFO__ === 'undefined' ? UNKNOWN : (__MINERVA_BUILD_INFO__ ?? UNKNOWN)
}
