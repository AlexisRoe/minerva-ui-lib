#!/usr/bin/env node
/*
 * Subsets the owner's TTFs into woff2 (spec section 5.5) and records hashes in
 * tools/fonts/fonts.lock.json. CI checks those hashes without this tool (scripts/check-fonts.ts).
 *
 *   pnpm fonts
 */
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import subsetFont from 'subset-font'
import { families, fontsCss, licenceName, outputName, rangeText, subsets } from './settings.ts'

const root = new URL('../../', import.meta.url)
const fontsDir = new URL('packages/ui/fonts/', root)
const sha256 = (data: Uint8Array | string): string => createHash('sha256').update(data).digest('hex')

rmSync(fontsDir, { recursive: true, force: true })
mkdirSync(fontsDir, { recursive: true })

const inputs: Record<string, string> = {}
const outputs: Record<string, { sha256: string; bytes: number }> = {}

for (const family of families) {
  const source = readFileSync(new URL(family.source, root))
  inputs[family.source] = sha256(source)
  inputs[family.licence] = sha256(readFileSync(new URL(family.licence, root)))
  for (const subset of subsets) {
    const woff2 = await subsetFont(source, rangeText(subset.unicodeRange), {
      targetFormat: 'woff2',
      variationAxes: family.axes,
    })
    const name = outputName(family, subset)
    writeFileSync(new URL(name, fontsDir), woff2)
    outputs[name] = { sha256: sha256(woff2), bytes: woff2.byteLength }
    console.log(`${name}  ${(woff2.byteLength / 1024).toFixed(1)} KB`)
  }
  copyFileSync(new URL(family.licence, root), new URL(licenceName(family), fontsDir))
}

const css = fontsCss()
writeFileSync(new URL('packages/ui/css/fonts.css', root), css)
const settings = sha256(readFileSync(new URL('settings.ts', import.meta.url)))
writeFileSync(new URL('fonts.lock.json', import.meta.url), `${JSON.stringify({ settings, inputs, outputs, css: sha256(css) }, null, 2)}\n`)
console.log('Wrote packages/ui/fonts/ and packages/ui/css/fonts.css')
