#!/usr/bin/env node
/*
 * Checks every text and surface token pair (spec section 12, "Contrast"). Only the pairs in
 * packages/ui/contrast-exceptions.json may fail. Exit code: 0 pass, 1 fail.
 */
import { readFileSync } from 'node:fs'
import { type ContrastException, checkContrast } from '../packages/ui/src/lib/contrast-check.ts'

const file = new URL('../packages/ui/contrast-exceptions.json', import.meta.url)
const { exceptions } = JSON.parse(readFileSync(file, 'utf8')) as { exceptions: ContrastException[] }
const report = checkContrast(exceptions)

console.log(`Checked ${report.checked} colour pairs.`)
console.log(`Provisional exceptions (${report.allowed.length}): ${report.allowed.join(', ') || 'none'}`)
if (report.problems.length > 0) {
  for (const problem of report.problems) console.error(`  ✗ ${problem}`)
  process.exit(1)
}
console.log('Contrast passes.')
