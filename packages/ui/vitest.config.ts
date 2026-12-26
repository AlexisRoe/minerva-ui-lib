import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import { defineProject } from 'vitest/config'
import { byteServer } from './tests/browser/byte-server.ts'

const src = fileURLToPath(new URL('./src/', import.meta.url))

// The "browser" project: the app foundation in Chromium, with the setup that `minerva-ui-lib/vitest`
// gives apps, and the shipped CSS in a contrast theme and on paper (spec sections 9 and 12).
export default defineProject({
  // Compiles tests/browser/media.css, and answers the requests of byte-sources.test.tsx.
  plugins: [tailwindcss(), byteServer()],
  // Tests import the public paths, as an app does. Here they resolve to the source, not dist.
  resolve: {
    alias: [
      { find: /^minerva-ui-lib\/((?:components|minerva|night)\/[\w-]+)$/, replacement: `${src}$1.tsx` },
      { find: /^minerva-ui-lib\/(hooks\/[\w-]+)$/, replacement: `${src}$1.ts` },
      { find: /^minerva-ui-lib\/(app|brand|icons|router)$/, replacement: `${src}$1/index.tsx` },
      { find: /^minerva-ui-lib\/(i18n|query|security|store)$/, replacement: `${src}$1/index.ts` },
    ],
  },
  test: {
    name: 'browser',
    include: ['tests/browser/**/*.test.tsx'],
    setupFiles: [`${src}vitest/setup.ts`],
    browser: { enabled: true, headless: true, provider: playwright({}), instances: [{ browser: 'chromium' }] },
  },
})
