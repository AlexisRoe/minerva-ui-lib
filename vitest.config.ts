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
          include: ['tests/**/*.test.ts', 'packages/ui/src/**/*.test.ts', 'packages/ui/tests/**/*.test.ts'],
        },
      },
      'apps/docs/vitest.config.ts',
    ],
  },
})
