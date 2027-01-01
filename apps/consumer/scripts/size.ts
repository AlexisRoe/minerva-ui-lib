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

/* Every budget is a gate. If one is exceeded, report the number and the cause. Only the owner raises a budget. */
const entries: Record<string, { code: string; budget: number; mustNotContain: string[] }> = {
  button: {
    code: "export { Button } from 'minerva-ui-lib/components/button'\n",
    // Raised from 15 KB by the owner, 23 December 2026 (ADR 0024).
    budget: 17 * KB,
    mustNotContain: ['dialog-content', 'i18next', 'useTranslation', 'QueryClient', 'RouterProvider', 'ScrollRestoration'],
  },
  'button-dialog': {
    code: "export { Button } from 'minerva-ui-lib/components/button'\nexport * from 'minerva-ui-lib/components/dialog'\n",
    // Raised from 35 KB by the owner, 23 December 2026 (ADR 0024).
    budget: 40 * KB,
    mustNotContain: ['i18next'],
  },
  'providers-without-query': {
    code: "export { MinervaProviders } from 'minerva-ui-lib/app'\nexport { createI18n } from 'minerva-ui-lib/i18n'\n",
    // What an app without server data gets (ADR 0041). Raised from 57 KB by the owner, 26 December 2026,
    // for the words of the new components, and from 60 KB on 1 January 2027, for French, Dutch and
    // Portuguese, with room for more languages and components. Measured 64.8 KB.
    budget: 75 * KB,
    mustNotContain: ['dialog-content', 'QueryClient', 'RouterProvider', 'ScrollRestoration'],
  },
  providers: {
    code: "export { MinervaProviders } from 'minerva-ui-lib/app'\nexport { createI18n } from 'minerva-ui-lib/i18n'\nexport { createQueryClient, QueryProvider } from 'minerva-ui-lib/query'\n",
    // Raised from 45 KB by the owner, 23 December 2026 (ADR 0030), and from 62 KB on 24 December 2026,
    // for the library's words in German and Spanish. Raised from 64 KB on 26 December 2026, for the words
    // of the new components, and from 68 KB on 1 January 2027, for French, Dutch and Portuguese, with room
    // for more languages and components. Measured 73.4 KB.
    budget: 85 * KB,
    mustNotContain: ['dialog-content', 'RouterProvider', 'ScrollRestoration'],
  },
}

/*
 * react-day-picker and date-fns come only with a calendar (ADR 0048). `CALENDAR` is a text of the
 * package that survives the bundler. The entry `date-picker` must contain it, so the check cannot
 * go blind without notice.
 */
const CALENDAR = 'rdp-'
for (const entry of Object.values(entries)) entry.mustNotContain.push(CALENDAR)
entries.input = {
  code: "export * from 'minerva-ui-lib/components/input'\nexport * from 'minerva-ui-lib/components/field'\n",
  // A field without a calendar, to compare with. Measured 42.4 KB.
  budget: 45 * KB,
  mustNotContain: [CALENDAR],
}
/* Measured 57.9, 118.6, 128.3 and 129.1 KB. react-day-picker with date-fns is 22.5 KB of each (ADR 0048). */
const withCalendar: Record<string, number> = { calendar: 61, 'date-picker': 122, 'date-range-picker': 132, 'date-time-picker': 133 }
for (const [name, budget] of Object.entries(withCalendar))
  entries[name] = { code: `export * from 'minerva-ui-lib/components/${name}'\n`, budget: budget * KB, mustNotContain: ['QueryClient'] }

/*
 * The table of bytes comes only with HexView. `HEX` is a text of it that survives the bundler. The
 * entry `hex-view` must contain it, so the check cannot go blind without notice.
 */
const HEX = 'hex-view-table'
for (const entry of Object.values(entries)) entry.mustNotContain.push(HEX)
/* Measured 32.7 and 54.0 KB. 17 KB of HexView are Field, Input and Button, which an app has already. */
entries['untrusted-text'] = { code: "export { UntrustedText } from 'minerva-ui-lib/security'\n", budget: 34 * KB, mustNotContain: [HEX] }
entries['hex-view'] = { code: "export { HexView } from 'minerva-ui-lib/security'\n", budget: 57 * KB, mustNotContain: [CALENDAR, 'QueryClient'] }

/*
 * Where HexView gets its bytes comes only with these two. `bytes=` is the start of the request for a
 * part. No other entry may contain it, and `from-url` must. Measured 1.5 KB.
 */
const SOURCE = 'bytes='
for (const entry of Object.values(entries)) entry.mustNotContain.push(SOURCE)
entries['from-url'] = { code: "export { fromBlob, fromUrl } from 'minerva-ui-lib/security'\n", budget: 2 * KB, mustNotContain: [HEX, 'useTranslation'] }

/* Each hook alone. The limit leaves no room for a component or for all the other hooks. */
const { exports } = JSON.parse(readFileSync(new URL('../node_modules/minerva-ui-lib/package.json', import.meta.url), 'utf8')) as {
  exports: Record<string, unknown>
}
for (const path of Object.keys(exports).filter((name) => name.startsWith('./hooks/'))) {
  const name = path.slice('./hooks/'.length)
  entries[name] = { code: `export * from 'minerva-ui-lib/hooks/${name}'\n`, budget: KB, mustNotContain: ['useTranslation', 'react/jsx-runtime', '@base-ui'] }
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
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${(gzip / KB).toFixed(1)} KB gzip of ${(entry.budget / KB).toFixed(0)} KB`)
  if (!ok) failures.push(`${name} is ${(gzip / KB).toFixed(1)} KB, over its ${entry.budget / KB} KB budget`)
  if (name in withCalendar && !code.includes(CALENDAR)) failures.push(`${name} has no "${CALENDAR}". Choose another text that marks the package`)
  if (name === 'hex-view' && !code.includes(HEX)) failures.push(`${name} has no "${HEX}". Choose another text that marks the table`)
  if (name === 'from-url' && !code.includes(SOURCE)) failures.push(`${name} has no "${SOURCE}". Choose another text that marks the request`)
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
