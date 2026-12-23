import { defineConfig } from 'vitest/config'

// Two projects: "unit" in Node, and "storybook", where every story runs in Chromium with axe
// (spec sections 10.1 and 12). The storybook project lives in apps/docs with its dependencies.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/**/*.test.ts', 'packages/ui/src/**/*.test.{ts,tsx}', 'packages/ui/tests/**/*.test.ts'],
        },
      },
      'apps/docs/vitest.config.ts',
    ],
    // `pnpm test:coverage`: line coverage of the unit tests (spec section 12). security/ must
    // reach 90%; app/ and cli/ join the threshold in the phases that build them.
    coverage: {
      provider: 'v8',
      include: ['packages/ui/src/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      reporter: ['text-summary', 'text'],
      thresholds: {
        'packages/ui/src/security/**': { lines: 90 },
      },
    },
  },
})
