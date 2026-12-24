#!/usr/bin/env node
/*
 * Checks the title and description of a pull request (docs/guides/tasks-and-pull-requests.md).
 * The title becomes the commit on main, so it follows Conventional Commits. The description must
 * say something in each section of the template that asks for proof.
 *
 *   PR_TITLE="feat(dialog): add undo" PR_BODY="$(cat body.md)" pnpm check:pr
 *
 * Both are untrusted input. CI passes them through `env` only, and nothing here runs them.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** The commit types this repository uses. */
export const COMMIT_TYPES = ['feat', 'fix', 'docs', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'style', 'revert'] as const

/** Sections that must hold more than the empty template. "None" is an answer. */
export const REQUIRED_SECTIONS = ['Original task', 'Work done', 'Proof', 'Risk'] as const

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

/** The text without HTML comments. A comment that never closes hides the rest, as on GitHub. */
function withoutComments(text: string): string {
  return text
    .split('<!--')
    .map((part, index) => {
      if (index === 0) return part
      const end = part.indexOf('-->')
      return end === -1 ? '' : part.slice(end + 3)
    })
    .join('')
}

/** The lines of each section, by heading. Only the template's own headings start a section. */
function sections(text: string, headings: readonly string[]): Map<string, string[]> {
  const found = new Map<string, string[]>()
  let current: string[] | undefined
  for (const raw of withoutComments(text).split(/\r?\n/)) {
    const line = raw.trim()
    const heading = line.startsWith('## ') ? line.slice(3).trim() : undefined
    if (heading !== undefined && headings.includes(heading)) {
      current = found.get(heading) ?? []
      found.set(heading, current)
    } else if (line !== '') current?.push(line)
  }
  return found
}

/** Problems with a description: a required section that is missing, or as empty as in the template. */
export function checkBody(body: string, template: string): string[] {
  const headings = [...withoutComments(template).matchAll(/^## (.+)$/gm)].map((match) => (match[1] ?? '').trim())
  const empty = sections(template, headings)
  const written = sections(body, headings)
  const problems: string[] = []
  for (const name of REQUIRED_SECTIONS) {
    const lines = written.get(name)
    if (!lines) problems.push(`The section "## ${name}" is missing.`)
    else if (lines.every((line) => empty.get(name)?.includes(line)))
      problems.push(`The section "## ${name}" is not filled in. Write "None" if nothing applies.`)
  }
  return problems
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
