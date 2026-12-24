import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { mergeConfig, type ViteUserConfig } from 'vitest/config'
import { DEDUPE } from '../lib/dedupe.ts'

/** What an app may change about its test setup. */
export interface MinervaTestConfigOptions {
  /** Merged last, into the whole configuration. */
  overrides?: ViteUserConfig | undefined
}

/** The setup file next to this one: TypeScript in this repository, JavaScript in the package. */
const setupFile = fileURLToPath(new URL(import.meta.url.endsWith('.ts') ? './setup.ts' : './setup.mjs', import.meta.url))

/**
 * The Vitest configuration for a Minerva app, with two projects:
 *
 * - `unit` runs `*.test.ts` in Node.
 * - `browser` runs `*.test.tsx` in Chromium, through Playwright.
 *
 * In both, a test fails on `console.error`, on a request nobody mocked, and on a missing
 * translation. The browser project runs without the app's Content-Security-Policy, because Vitest's
 * own page would break under it. Check the policy with `vite preview`.
 * @param options - the app's own Vitest settings
 */
export function defineMinervaTestConfig(options: MinervaTestConfigOptions = {}): ViteUserConfig {
  const config: ViteUserConfig = {
    plugins: [react(), tailwindcss()],
    resolve: { dedupe: DEDUPE },
    test: {
      projects: [
        {
          extends: true,
          test: { name: 'unit', environment: 'node', include: ['{src,tests}/**/*.test.ts'], setupFiles: [setupFile] },
        },
        {
          extends: true,
          test: {
            name: 'browser',
            include: ['{src,tests}/**/*.test.tsx'],
            setupFiles: [setupFile],
            browser: { enabled: true, headless: true, provider: playwright({}), instances: [{ browser: 'chromium' }] },
          },
        },
      ],
    },
  }
  return options.overrides ? mergeConfig(config, options.overrides) : config
}
