#!/usr/bin/env node
/*
 * Prints the release notes of a version as people read them on GitHub: docs/releases/vX.Y.Z.md without
 * its header. release.yml publishes this text. Needs no installed packages.
 *
 *   node scripts/release-notes.ts            the version in packages/ui/package.json
 *   node scripts/release-notes.ts v1.2.3     an earlier one
 */
import { readFileSync } from 'node:fs'
import { withoutHeader } from './lib/front-matter.ts'

/** The text to publish. Throws rather than publish a header, or nothing. */
export function releaseText(notes: string): string {
  const text = withoutHeader(notes)
  if (!text.startsWith('# v')) throw new Error('The release notes do not start with "# v" and the version below their header.')
  return text
}

if (import.meta.main) {
  const root = new URL('../', import.meta.url)
  const { version } = JSON.parse(readFileSync(new URL('packages/ui/package.json', root), 'utf8')) as { version: string }
  // `||`, because a rehearsal passes an empty tag.
  const tag = process.argv[2] || `v${version}`
  if (!/^v\d+\.\d+\.\d+(-[0-9a-z.]+)?$/.test(tag)) throw new Error(`"${tag}" is not a tag such as v1.2.3.`)
  process.stdout.write(releaseText(readFileSync(new URL(`docs/releases/${tag}.md`, root), 'utf8')))
}
