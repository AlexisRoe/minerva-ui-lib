/*
 * Takes the header off a document: the YAML between two `---` lines at its start (docs/guides/documentation.md).
 * Imports nothing, because the release workflow uses it before anything is installed, and Storybook
 * uses it too.
 */

/** A document in its two parts. */
export interface Document {
  /** The YAML, without its `---` lines. `undefined` if the document has no header, or one without an end. */
  readonly header: string | undefined
  /** Everything after the header. Without a header, the whole text. */
  readonly body: string
}

const HEADER = /^---\r?\n((?:(?!---\r?(?:\n|$))[^\n]*\n)*)---\r?(?:\n|$)/

export function splitDocument(text: string): Document {
  const match = HEADER.exec(text)
  return match ? { header: match[1] ?? '', body: text.slice(match[0].length) } : { header: undefined, body: text }
}

/** The text that people read, without the header and the empty lines after it. */
export const withoutHeader = (text: string): string => {
  const { header, body } = splitDocument(text)
  return header === undefined ? text : body.replace(/^(?:[ \t]*\r?\n)+/, '')
}
