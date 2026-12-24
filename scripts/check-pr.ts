#!/usr/bin/env node
/*
 * Checks the title and description of a pull request (docs/guides/tasks-and-pull-requests.md).
 * The title becomes the commit on main, so it follows Conventional Commits. The description must
 * say something in each section of the template except the checklist.
 *
 *   PR_TITLE="feat(dialog): add undo" PR_BODY="$(cat body.md)" pnpm check:pr
 *
 * Both are untrusted input. CI passes them through `env` only, and nothing here runs them.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { unfilledSections } from './lib/markdown-sections.ts'

/** The commit types this repository uses. */
export const COMMIT_TYPES = ['feat', 'fix', 'docs', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'style', 'revert'] as const

/** Sections that must hold more than the empty template. "None" is an answer. */
export const REQUIRED_SECTIONS = ['Summary', 'What you have to do', 'Original task', 'Work done', 'Proof', 'Risk'] as const

/** Problems with a title, in words for its author. An empty list means it is fine. */
export function checkTitle(title: string): string[] {
  const match = /^([a-z]+)(\([a-z0-9][a-z0-9-]*\))?!?: (.*)$/.exec(title)
  if (!match) return [`The title "${title}" does not follow "type(scope): what changes", for example "feat(dialog): add undo".`]
  const problems: string[] = []
  const type = match[1] ?? ''
  const subject = match[3] ?? ''
  if (!COMMIT_TYPES.some((known) => known === type)) problems.push(`The title starts with "${type}". Use one of: ${COMMIT_TYPES.join(', ')}.`)
  if (subject.trim() === '' || subject !== subject.trim()) problems.push('The title needs a description after the colon, with one space before it.')
  if (subject.endsWith('.')) problems.push('The title ends with a full stop. Leave it out.')
  return problems
}

/** Problems with a description: a required section that is missing, or as empty as in the template. */
export function checkBody(body: string, template: string): string[] {
  return unfilledSections(body, template, REQUIRED_SECTIONS)
}

if (import.meta.main) {
  const template = readFileSync(fileURLToPath(new URL('../.github/pull_request_template.md', import.meta.url)), 'utf8')
  const problems = checkTitle(process.env.PR_TITLE ?? '')
  // Dependabot writes its own description.
  if (process.env.PR_AUTHOR !== 'dependabot[bot]') problems.push(...checkBody(process.env.PR_BODY ?? '', template))
  if (problems.length > 0) {
    console.error(`${problems.join('\n')}\n\nSee docs/guides/commits.md and docs/guides/tasks-and-pull-requests.md.`)
    process.exit(1)
  }
  console.log('Title and description are fine.')
}
