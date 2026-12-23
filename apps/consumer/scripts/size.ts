#!/usr/bin/env node
/*
 * Size budgets from spec section 12, measured as an app gets them: bundled and minified from the
 * installed tarball, gzip, React excluded. Also checks success criterion 2: an app importing only
 * Button ships no code from Dialog, i18n, router or query.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'

const OUT = new URL('../dist-size/', import.meta.url)
const KB = 1024

/*
 * `gate` marks the budgets a phase gate requires now. Phase 2 requires Button (spec section 14);
 * the others become gates with section 12 in Phase 8. Until then an overrun is reported, loudly,
 * and listed in OPEN-QUESTIONS.md for the owner. Only the owner raises a budget.
 */
const entries: Record<string, { code: string; budget: number; gate: boolean; mustNotContain: string[] }> = {
  button: {
    code: "export { Button } from 'minerva-ui-lib/components/button'\n",
    // Raised from 15 KB by the owner, 23 December 2026 (OPEN-QUESTIONS P2-6).
    budget: 17 * KB,
    gate: true,
    mustNotContain: ['dialog-content', 'i18next', 'useTranslation', 'QueryClient', 'RouterProvider', 'ScrollRestoration'],
  },
  'button-dialog': {
    code: "export { Button } from 'minerva-ui-lib/components/button'\nexport * from 'minerva-ui-lib/components/dialog'\n",
    // Raised from 35 KB by the owner, 23 December 2026 (OPEN-QUESTIONS P2-6).
    budget: 40 * KB,
    gate: false,
    mustNotContain: ['i18next'],
  },
  providers: {
    code: "export { MinervaProviders } from 'minerva-ui-lib/app'\nexport { createI18n } from 'minerva-ui-lib/i18n'\nexport { createQueryClient } from 'minerva-ui-lib/query'\n",
    // Raised from 45 KB by the owner, 23 December 2026 (ADR 0030).
    budget: 62 * KB,
    gate: false,
    mustNotContain: ['dialog-content', 'RouterProvider', 'ScrollRestoration'],
  },
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const failures: string[] = []
for (const [name, entry] of Object.entries(entries)) {
  const file = new URL(`${name}.entry.js`, OUT)
  writeFileSync(file, entry.code)
  await build({
    configFile: false,
    logLevel: 'warn',
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      outDir: new URL(`${name}/`, OUT).pathname,
      emptyOutDir: true,
      minify: true,
      lib: { entry: file.pathname, formats: ['es'], fileName: name },
      rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'] },
    },
  })
  const dir = new URL(`${name}/`, OUT)
  const code = readdirSync(dir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => readFileSync(new URL(f, dir), 'utf8'))
    .join('\n')
  const gzip = gzipSync(code, { level: 9 }).length
  const ok = gzip <= entry.budget
  const status = ok ? 'ok  ' : entry.gate ? 'FAIL' : 'OVER BUDGET, reported (gate from Phase 8, OPEN-QUESTIONS P2-6):'
  console.log(`${status} ${name}: ${(gzip / KB).toFixed(1)} KB gzip of ${(entry.budget / KB).toFixed(0)} KB`)
  if (!ok && entry.gate) failures.push(`${name} is ${(gzip / KB).toFixed(1)} KB, over its ${entry.budget / KB} KB budget`)
  for (const text of entry.mustNotContain) if (code.includes(text)) failures.push(`${name} contains "${text}"`)
}

const assets = new URL('../dist/assets/', import.meta.url)
const css = readdirSync(assets).filter((f) => f.endsWith('.css'))
const cssGzip = css.reduce((sum, f) => sum + gzipSync(readFileSync(new URL(f, assets)), { level: 9 }).length, 0)
const cssOk = cssGzip <= 25 * KB
console.log(`${cssOk ? 'ok  ' : 'FAIL'} app CSS: ${(cssGzip / KB).toFixed(1)} KB gzip of 25 KB`)
if (!cssOk) failures.push(`the app's CSS is ${(cssGzip / KB).toFixed(1)} KB, over its 25 KB budget`)

if (failures.length > 0) {
  console.error(`Size check failed:\n${failures.join('\n')}`)
  process.exit(1)
}
