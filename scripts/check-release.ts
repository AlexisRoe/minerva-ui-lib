#!/usr/bin/env node
/*
 * Every version of the package has its release notes, docs/releases/vX.Y.Z.md.
 *
 *   pnpm check:release          the version in packages/ui/package.json has notes (CI)
 *   pnpm check:release v1.2.3   the same, and the tag belongs to that version (release.yml)
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { withoutHeader } from './lib/front-matter.ts'
import { unfilledSections, withoutComments } from './lib/markdown-sections.ts'

/** Sections of docs/releases/TEMPLATE.md. All must say something, if only "None". */
export const RELEASE_SECTIONS = ['Summary', 'Breaking changes', 'New', 'Fixed', 'Security', 'How to verify'] as const

/** The version of a package that has never been released. */
const UNRELEASED = '0.0.0'
/** Semantic versioning, with an optional pre-release such as `-beta.1`. */
const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9a-z]+(\.[0-9a-z]+)*)?$/

export interface Release {
  /** The version in packages/ui/package.json. */
  readonly version: string
  /** The tag being released, such as `v1.2.3`. Leave it out for the check in CI. */
  readonly tag?: string | undefined
  /** The text of the release notes, or `undefined` if there is no such file. */
  readonly notes?: string | undefined
  /** The text of docs/releases/TEMPLATE.md. */
  readonly template: string
}

/** Problems that stop a release, in words for the person who prepares it. */
export function checkRelease({ version, tag, notes, template }: Release): string[] {
  if (!VERSION.test(version)) return [`"${version}" in packages/ui/package.json is not a version such as 1.2.3.`]
  if (tag !== undefined && tag !== `v${version}`) return [`The tag ${tag} does not match the package, which has version ${version}.`]
  if (version === UNRELEASED) return tag === undefined ? [] : [`${version} stands for "never released". Raise the version first.`]
  const file = `docs/releases/v${version}.md`
  if (notes === undefined) return [`${file} is missing. Copy docs/releases/TEMPLATE.md.`]
  const problems: string[] = []
  const title = withoutComments(withoutHeader(notes)).trimStart().split(/\r?\n/, 1)[0] ?? ''
  if (title !== `# v${version}` && !title.startsWith(`# v${version}: `))
    problems.push(`${file} must start with "# v${version}" or "# v${version}: a short title", below its header.`)
  else if (/<[^>]*>/.test(title)) problems.push(`${file} still has the placeholder in its title. Write one, or end after the version.`)
  problems.push(...unfilledSections(notes, template, RELEASE_SECTIONS).map((problem) => `${file}: ${problem}`))
  return problems
}

if (import.meta.main) {
  const root = new URL('../', import.meta.url)
  const read = (path: string): string => readFileSync(fileURLToPath(new URL(path, root)), 'utf8')
  const { version } = JSON.parse(read('packages/ui/package.json')) as { version: string }
  const path = `docs/releases/v${version}.md`
  const notes = VERSION.test(version) && existsSync(fileURLToPath(new URL(path, root))) ? read(path) : undefined
  const problems = checkRelease({ version, tag: process.argv[2], notes, template: read('docs/releases/TEMPLATE.md') })
  if (problems.length > 0) {
    console.error(`${problems.join('\n')}\n\nSee docs/releases/README.md.`)
    process.exit(1)
  }
  console.log(version === UNRELEASED ? 'Nothing has been released yet.' : `${path} is complete.`)
}
