#!/usr/bin/env node
/*
 * Decides whether release.yml may stage a version on npm. The workflow signs in as a trusted publisher,
 * which is set up in the package's settings. So the package must exist, and the owner publishes the
 * first version by hand (docs/releases/PUBLISHING.md).
 *
 *   node scripts/npm-status.ts
 *
 * Asks the public registry and changes nothing. In a workflow it writes the output "stage".
 */
import { appendFileSync, readFileSync } from 'node:fs'

/* Written out, not read from package.json: no file decides where this request goes. */
const REGISTRY = 'https://registry.npmjs.org/minerva-ui-lib'

/** `stage` is true if the version can be staged. `reason` is for the person who reads the log. */
export interface NpmStatus {
  readonly stage: boolean
  readonly reason: string
}

/**
 * Reads the registry's answer. Throws on anything unexpected: a registry that is down must not look
 * like a package that does not exist.
 * @param status - the HTTP status
 * @param body - the parsed answer, if there is one
 * @param version - the version to be released
 */
export function npmStatus(status: number, body: unknown, version: string): NpmStatus {
  if (status === 404)
    return { stage: false, reason: 'The package is not on npm yet. The owner publishes this first version by hand: docs/releases/PUBLISHING.md' }
  const versions = (body as { versions?: unknown } | undefined)?.versions
  if (status !== 200 || typeof versions !== 'object' || versions === null) throw new Error(`The npm registry gave an unexpected answer (status ${status}).`)
  if (Object.hasOwn(versions, version)) return { stage: false, reason: `${version} is already on npm.` }
  return { stage: true, reason: `${version} will be staged. It goes live after a person approves it.` }
}

if (import.meta.main) {
  const { version } = JSON.parse(readFileSync(new URL('../packages/ui/package.json', import.meta.url), 'utf8')) as { version: string }
  const response = await fetch(REGISTRY, { signal: AbortSignal.timeout(20_000) })
  const { stage, reason } = npmStatus(response.status, response.ok ? await response.json() : undefined, version)
  console.log(process.env.GITHUB_ACTIONS ? `::notice title=npm::${reason}` : reason)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `stage=${stage}\n`)
}
