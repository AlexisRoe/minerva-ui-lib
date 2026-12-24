/* bin/check-prerequisites.cjs must run on an old Node.js, so it stays CommonJS. This gives it types. */
import { createRequire } from 'node:module'

/** One tool the check looked at. */
export interface PrerequisiteResult {
  name: string
  status: 'ok' | 'warning' | 'optional' | 'missing' | 'outdated'
  found: string | null
  wanted: string
  message: string
  fix: string | null
}

/** The result for one profile. */
export interface PrerequisiteReport {
  profile: string
  /** False if something required is missing or too old. */
  ready: boolean
  results: PrerequisiteResult[]
}

/** The package managers the commands know. */
export type PackageManagerName = 'pnpm' | 'npm'

/** The check behind `minerva-ui-lib check`. The same path from `src/cli` and `dist/cli`. */
export const prerequisites: {
  evaluate: (profile: 'app' | 'app-npm' | 'repo' | 'release') => PrerequisiteReport
  packageManagerOf: (root: string) => PackageManagerName
  print: (report: PrerequisiteReport) => void
} = createRequire(import.meta.url)('../../bin/check-prerequisites.cjs')
