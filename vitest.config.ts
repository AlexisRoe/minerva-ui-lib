import { fileURLToPath } from 'node:url'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const src = fileURLToPath(new URL('./packages/ui/src/', import.meta.url))

// Three projects: "unit" in Node; "browser", the app foundation in Chromium with the setup that
// `minerva-ui-lib/vitest` gives apps; and "storybook", where every story runs in Chromium with axe
// (spec sections 9, 10.1 and 12). The storybook project lives in apps/docs with its dependencies.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/**/*.test.ts', 'packages/ui/src/**/*.test.{ts,tsx}', 'packages/ui/tests/**/*.test.ts'],
          // Run by packages/ui/tests/vitest-preset.test.ts. Some of its tests must fail.
          exclude: ['**/node_modules/**', 'packages/ui/tests/fixtures/**'],
        },
      },
      {
        root: './packages/ui',
        // Tests import the public paths, as an app does. Here they resolve to the source, not dist.
        resolve: {
          alias: [
            { find: /^minerva-ui-lib\/((?:components|minerva|night)\/[\w-]+)$/, replacement: `${src}$1.tsx` },
            { find: /^minerva-ui-lib\/(app|brand|icons|router)$/, replacement: `${src}$1/index.tsx` },
            { find: /^minerva-ui-lib\/(i18n|query|store)$/, replacement: `${src}$1/index.ts` },
          ],
        },
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.test.tsx'],
          setupFiles: [`${src}vitest/setup.ts`],
          browser: { enabled: true, headless: true, provider: playwright({}), instances: [{ browser: 'chromium' }] },
        },
      },
      'apps/docs/vitest.config.ts',
    ],
    // `pnpm test:coverage`: line coverage of the unit and browser tests (spec section 12).
    // security/, the app foundation and cli/ must reach 90%.
    coverage: {
      provider: 'v8',
      include: ['packages/ui/src/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      reporter: ['text-summary', 'text'],
      thresholds: {
        'packages/ui/src/security/**': { lines: 90 },
        'packages/ui/src/cli/**': { lines: 90 },
        'packages/ui/src/{app,i18n,router,query,store}/**': { lines: 90 },
      },
    },
  },
})
