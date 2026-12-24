/*
 * npm's safety rules in an app's .npmrc, the counterpart of pnpm-rules.ts. The file can hold tokens, so
 * nothing here prints or returns a line of the app: only the names and values of the template.
 */

/** A line such as `min-release-age = 3`. A name without a value means true. */
const SETTING = /^[ \t]*([^\s=;#[][^=]*?)[ \t]*(?:=[ \t]*(.*?))?[ \t]*$/

/** What each rule must be. The values that are as strict as the template's, or stricter. */
const PROTECTIONS: Readonly<Record<string, (value: string, settings: ReadonlyMap<string, string>) => boolean>> = {
  'min-release-age': (value) => /^\d+$/.test(value) && Number(value) >= 3,
  'allow-git': (value) => ['root', 'none'].includes(value),
  'allow-remote': (value) => ['root', 'none'].includes(value),
  // Running no script at all is stricter.
  'strict-allow-scripts': (value, settings) =>
    settings.get('ignore-scripts') === 'true' || (value === 'true' && settings.get('dangerously-allow-all-scripts') !== 'true'),
}

/** The settings by name, without the brackets of a list. Undefined if the file has sections. */
function settings(text: string): Map<string, string> | undefined {
  const found = new Map<string, string>()
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (/^\s*([;#]|$)/.test(line)) continue
    if (/^\s*\[/.test(line)) return undefined
    const [, name, value] = SETTING.exec(line) ?? []
    // The last one counts, as in npm.
    if (name !== undefined) found.set(name.replace(/\[\]$/, ''), (value ?? 'true').replace(/^(["'])(.*)\1$/, '$2'))
  }
  return found
}

/**
 * Adds the rules that an .npmrc lacks. What the app set itself stays as it is.
 * @param text - the app's file
 * @param template - the file of a new app
 * @returns the new text and the names of the added rules, or undefined if the file has sections
 */
export function completeNpmrc(text: string, template: string): { text: string; added: string[] } | undefined {
  const [have, want] = [settings(text), settings(template)]
  if (!have || !want) return undefined
  const added = [...want.keys()].filter((name) => !have.has(name))
  if (added.length === 0) return { text, added }
  const end = text.includes('\r\n') ? '\r\n' : '\n'
  const lines = template.split(/\r?\n/).filter((line) => added.includes((SETTING.exec(line)?.[1] ?? '').replace(/\[\]$/, '')))
  const block = ['# Added by minerva-ui-lib: protects the app against freshly published, hostile packages.', ...lines].join(end)
  return { text: `${text.trim() === '' ? '' : `${text.trimEnd()}${end}${end}`}${block}${end}`, added }
}

/**
 * The protections that an app's .npmrc lacks or weakens.
 * @param text - the app's file
 * @param template - the file of a new app
 * @returns lines to write into the file, such as `min-release-age=3`
 */
export function weakNpmrc(text: string, template: string): string[] {
  const [have, want] = [settings(text) ?? new Map<string, string>(), settings(template)]
  return Object.entries(PROTECTIONS).flatMap(([name, isGood]) => (isGood(have.get(name) ?? '', have) ? [] : [`${name}=${want?.get(name)}`]))
}
