import { defineConfig } from 'vitest/config'

// Three projects: "unit" in Node; "browser", the app foundation in Chromium with the setup that
// `minerva-ui-lib/vitest` gives apps; and "storybook", where every story runs in Chromium with axe
// (spec sections 9, 10.1 and 12). The last two live beside the dependencies they need.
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
      'packages/ui/vitest.config.ts',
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
