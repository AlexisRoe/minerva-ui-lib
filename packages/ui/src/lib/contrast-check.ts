/*
 * Compares every token pair with contrast-exceptions.json (spec 5.2 and 12). Shared by the
 * contrast script and its unit test.
 */
import { measurePair } from './contrast.ts'
import { type ContrastPair, contrastPairs } from './tokens.ts'

export interface ContrastException {
  readonly id: string
  readonly use: string
  readonly foreground: string
  readonly background: string
  readonly ratio: number
  readonly status: 'provisional'
}

export interface ContrastReport {
  /** Failing pairs with an exception, by ID. */
  readonly allowed: readonly string[]
  readonly problems: readonly string[]
  readonly checked: number
}

const key = (fg: string, bg: string): string => `${fg.toUpperCase()} on ${bg.toUpperCase()}`

/** `pairs` is for the unit test, which needs a failing pair. Everything else checks the token pairs. */
export function checkContrast(exceptions: readonly ContrastException[], pairs: readonly ContrastPair[] = contrastPairs): ContrastReport {
  const listed = new Map(exceptions.map((e) => [key(e.foreground, e.background), e]))
  const used = new Set<string>()
  const allowed = new Set<string>()
  const problems: string[] = []
  let checked = 0

  for (const pair of pairs) {
    for (const result of measurePair(pair)) {
      checked++
      const k = key(result.foreground, result.background)
      const exception = listed.get(k)
      if (exception) used.add(k)
      if (result.passes) {
        if (exception) problems.push(`${exception.id} (${k}) now passes at ${result.ratio}. Remove it from contrast-exceptions.json.`)
        continue
      }
      if (!exception) {
        problems.push(`${pair.use}: ${k} is ${result.ratio}, below ${pair.min}, and not in contrast-exceptions.json.`)
      } else if (exception.ratio !== result.ratio) {
        problems.push(`${exception.id} (${k}) is ${result.ratio}, but contrast-exceptions.json says ${exception.ratio}.`)
      } else {
        allowed.add(exception.id)
      }
    }
  }
  for (const [k, e] of listed) {
    if (!used.has(k)) problems.push(`${e.id} (${k}) matches no token pair. Remove it or fix the pair.`)
  }
  return { allowed: [...allowed].sort(), problems, checked }
}
