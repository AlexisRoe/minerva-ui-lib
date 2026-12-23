#!/usr/bin/env node
/*
 * Checks the committed fonts without installing the font tool (spec section 5.5):
 * the sources, licences and settings still match tools/fonts/fonts.lock.json, the woff2 files and
 * fonts.css are the ones the tool wrote, and the Latin subset fits the budget.
 * Exit code: 0 pass, 1 fail. On failure, run `pnpm fonts` and commit the result.
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { BUDGET, families, licenceName, outputName, subsets } from '../tools/fonts/settings.ts'

interface Lock {
  settings: string
  inputs: Record<string, string>
  outputs: Record<string, { sha256: string; bytes: number }>
  css: string
}

const root = new URL('../', import.meta.url)
const at = (path: string): URL => new URL(path, root)
const sha256 = (path: string): string =>
  createHash('sha256')
    .update(readFileSync(at(path)))
    .digest('hex')
const lock = JSON.parse(readFileSync(at('tools/fonts/fonts.lock.json'), 'utf8')) as Lock
const problems: string[] = []

if (sha256('tools/fonts/settings.ts') !== lock.settings) problems.push('tools/fonts/settings.ts changed since the fonts were generated.')
for (const [path, hash] of Object.entries(lock.inputs)) {
  if (!existsSync(at(path))) problems.push(`${path} is missing.`)
  else if (sha256(path) !== hash) problems.push(`${path} changed since the fonts were generated.`)
}

const expected = new Set<string>()
let latin = 0
for (const family of families) {
  expected.add(licenceName(family))
  for (const subset of subsets) {
    const name = outputName(family, subset)
    expected.add(name)
    const path = `packages/ui/fonts/${name}`
    const record = lock.outputs[name]
    if (!record || !existsSync(at(path))) problems.push(`${path} is missing.`)
    else if (sha256(path) !== record.sha256) problems.push(`${path} is not the file the font tool wrote.`)
    else if (subset.inBudget) latin += record.bytes
  }
  const licence = `packages/ui/fonts/${licenceName(family)}`
  if (!existsSync(at(licence)) || sha256(licence) !== lock.inputs[family.licence]) problems.push(`${licence} is missing or differs from the source.`)
}
for (const file of readdirSync(at('packages/ui/fonts/'))) {
  if (!expected.has(file)) problems.push(`packages/ui/fonts/${file} is not produced by the font tool.`)
}
if (sha256('packages/ui/css/fonts.css') !== lock.css) problems.push('packages/ui/css/fonts.css is not the file the font tool wrote.')

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`
console.log(`Latin subset: ${kb(latin)} of ${kb(BUDGET)}.`)
if (latin > BUDGET) problems.push(`The Latin subset is ${kb(latin)}, over the ${kb(BUDGET)} budget.`)

if (problems.length > 0) {
  for (const problem of problems) console.error(`  ✗ ${problem}`)
  console.error('Run `pnpm fonts` and commit the result.')
  process.exit(1)
}
console.log('Fonts match tools/fonts/fonts.lock.json.')
