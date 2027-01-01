/* Reads Markdown for the checks: its prose, and whether the sections of a template are filled in. */
import { splitDocument } from './front-matter.ts'

/** The text without HTML comments. A comment that never closes hides the rest, as on GitHub. */
export function withoutComments(text: string): string {
  return text
    .split('<!--')
    .map((part, index) => {
      if (index === 0) return part
      const end = part.indexOf('-->')
      return end === -1 ? '' : part.slice(end + 3)
    })
    .join('')
}

const blank = (text: string): string => text.replace(/[^\n]/g, ' ')

/** The page without its header, code blocks and comments. Every line stays where it was. */
export function prose(text: string): string {
  const { body } = splitDocument(text)
  const visible = (blank(text.slice(0, text.length - body.length)) + body)
    .replace(/^( *)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ *\2[^\n]*$/gm, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
  return withoutComments(visible)
}

/** The prose without `code` inside a sentence. */
export const withoutInlineCode = (text: string): string => text.replace(/(`+)(?!`)[^\n]*?[^`\n]\1(?!`)/g, blank)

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

/** Problems with the named sections: one is missing, or says no more than the empty template. */
export function unfilledSections(text: string, template: string, names: readonly string[]): string[] {
  const headings = [...withoutComments(template).matchAll(/^## (.+)$/gm)].map((match) => (match[1] ?? '').trim())
  const empty = sections(template, headings)
  const written = sections(text, headings)
  const problems: string[] = []
  for (const name of names) {
    const lines = written.get(name)
    if (!lines) problems.push(`The section "## ${name}" is missing.`)
    else if (lines.every((line) => empty.get(name)?.includes(line)))
      problems.push(`The section "## ${name}" is not filled in. Write "None" if nothing applies.`)
  }
  return problems
}
