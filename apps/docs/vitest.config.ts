import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineProject } from 'vitest/config'

const BROWSERS = ['chromium', 'firefox', 'webkit'] as const
const chosen = process.env.STORY_BROWSER ?? 'chromium'
const browser = BROWSERS.find((name) => name === chosen)
if (browser === undefined) throw new Error(`STORY_BROWSER is "${chosen}". Use ${BROWSERS.join(', ')}.`)

// Every story is a test (spec 10.1): render, play function, axe. Chromium on each pull request;
// stories.yml sets STORY_BROWSER to run them in Firefox and WebKit every night.
export default defineProject({
  plugins: [storybookTest({ configDir: `${import.meta.dirname}/.storybook` })],
  test: {
    name: 'storybook',
    ...(browser === 'chromium' ? {} : { setupFiles: ['./.storybook/patient.ts'], testTimeout: 60_000 }),
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({}),
      instances: [{ browser }],
    },
  },
})
