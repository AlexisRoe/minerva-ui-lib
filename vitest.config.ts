import { defineConfig } from 'vitest/config'

// Phase 0: the Node "unit" project only. The Chromium "browser" project arrives with
// the first component in Phase 2 (spec section 9, defineMinervaTestConfig).
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/**/*.test.ts', 'packages/ui/src/**/*.test.ts'],
        },
      },
    ],
  },
})
