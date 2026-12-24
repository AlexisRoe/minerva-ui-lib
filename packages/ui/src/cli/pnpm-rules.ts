/*
 * pnpm's safety rules in an app's pnpm-workspace.yaml. `init` adds the ones that are missing, and
 * `doctor` looks for them. Both read them from the template, so there is one list.
 *
 * There is no YAML parser here, because the library would have to ship one. The file is read line by
 * line, and one that is not a plain list of settings is left alone.
 */

/** A setting that starts a line, such as `minimumReleaseAge: 4320 # three days`. */
const SETTING = /^(["']?)([\w-]+)\1[ \t]*:(?:[ \t]+(.*))?$/

/** The rules that protect an install. `saveExact` is not one: doctor looks at the versions themselves. */
const PROTECTIONS = ['minimumReleaseAge', 'blockExoticSubdeps', 'strictDepBuilds', 'trustPolicy'] as const

const linesOf = (text: string): string[] => text.replace(/^\uFEFF/, '').split(/\r?\n/)

/** Each setting at the start of a line, with all its lines. Undefined if the file has another shape. */
function settings(text: string): Map<string, string[]> | undefined {
  const found = new Map<string, string[]>()
  let current: string[] | undefined
  for (const line of linesOf(text)) {
    if (/^\s*(#|$)/.test(line)) continue
    const name = SETTING.exec(line)?.[2]
    if (name !== undefined) {
      current = [line]
      found.set(name, current)
    } else if (current && /^([ \t]|-[ \t])/.test(line)) current.push(line)
    else return undefined
  }
  return found
}

/** The value on the line of a setting, without quotes and comment. */
const settingValue = (line = ''): string =>
  (SETTING.exec(line)?.[3] ?? '')
    .replace(/(^|[ \t]+)#.*$/, '')
    .trim()
    .replace(/^(["'])(.*)\1$/, '$2')

/**
 * Adds the rules that a pnpm-workspace.yaml lacks. What the app set itself stays as it is.
 * @param text - the app's file
 * @param template - the file of a new app
 * @returns the new text and the names of the added rules, or undefined if the file has a shape this cannot extend
 */
export function completeRules(text: string, template: string): { text: string; added: string[] } | undefined {
  const [have, want] = [settings(text), settings(template)]
  if (!have || !want) return undefined
  const missing = [...want].filter(([name]) => !have.has(name))
  // `pnpm add` lets in only the one version it has just installed. The next one must pass as well.
  let next = have.has('minimumReleaseAgeExclude')
    ? text.replace(/^([ \t]*-[ \t]+)(["']?)minerva-ui-lib@[^"'\r\n#]*\2[ \t]*(?=\r?$)/gm, '$1minerva-ui-lib')
    : text
  if (missing.length > 0) {
    const end = text.includes('\r\n') ? '\r\n' : '\n'
    const block = ['# Added by minerva-ui-lib: protects the app against freshly published, hostile packages.', ...missing.flatMap(([, lines]) => lines)]
    next = `${next.trim() === '' ? '' : `${next.trimEnd()}${end}${end}`}${block.join(end)}${end}`
  }
  return { text: next, added: missing.map(([name]) => name) }
}

/**
 * The protections that an app's pnpm-workspace.yaml lacks or weakens.
 * @param text - the app's file
 * @param template - the file of a new app
 * @returns lines to write into the file, such as `trustPolicy: no-downgrade`
 */
export function weakRules(text: string, template: string): string[] {
  const [have, want] = [settings(text), settings(template)]
  return PROTECTIONS.flatMap((name) => {
    const [is, should] = [settingValue(have?.get(name)?.[0]), settingValue(want?.get(name)?.[0])]
    // A longer wait is stricter, and fine.
    const good = is === should || (name === 'minimumReleaseAge' && /^\d+$/.test(is) && Number(is) >= Number(should))
    return good ? [] : [`${name}: ${should}`]
  })
}
