import { fileURLToPath } from 'node:url'
import { defineMain } from '@storybook/react-vite/node'
import tailwindcss from '@tailwindcss/vite'
import { documents } from './documents.ts'
import { describeBuild, readBuild } from './version.ts'

const src = fileURLToPath(new URL('../../../packages/ui/src/', import.meta.url))

// Spec section 10.1: docs, a11y and vitest addons only; no telemetry, no cloud service.
export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  storySorts: [
    {
      order: [
        'Start',
        ['What Minerva UI is', 'Installing', 'The two grounds', 'Writing style'],
        'Guides',
        [
          'Adapting components',
          'Forms',
          'Colours, sizes and other tokens',
          'Routing',
          'Data from the server',
          'Stores and sign-out',
          'Texts and languages',
          'Contrast themes and printing',
          'Testing',
          'Security',
          'Deployment headers',
          'Cloudflare',
        ],
        'Foundations',
        'Components',
        'Minerva',
        'Security',
        'Hooks',
        ['State', 'App', 'Browser', 'Page and elements', 'Time'],
        'Patterns',
        'Views',
        ['Report', 'Inspect', 'Respond', 'Understand', 'Educate', 'Settings', 'Website', 'App'],
      ],
    },
  ],
  // Read by manager.ts. A tag and no script, so the policy of the site needs no new hash.
  managerHead: (head) => `${head}<meta name="minerva-build" content="${describeBuild(readBuild())}">`,
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), documents(), tailwindcss()]
    // Stories import the public paths, as an app does. Here they resolve to the source, not dist.
    const alias = [
      { find: /^minerva-ui-lib\/(components|minerva)\/([\w-]+)$/, replacement: `${src}$1/$2.tsx` },
      { find: /^minerva-ui-lib\/(hooks\/[\w-]+)$/, replacement: `${src}$1.ts` },
      { find: /^minerva-ui-lib\/(app|brand|icons|router)$/, replacement: `${src}$1/index.tsx` },
      { find: /^minerva-ui-lib\/(i18n|headers|query|security|store)$/, replacement: `${src}$1/index.ts` },
    ]
    const existing = config.resolve?.alias ?? []
    const before = Array.isArray(existing) ? existing : Object.entries(existing).map(([find, replacement]) => ({ find, replacement }))
    config.resolve = { ...config.resolve, alias: [...alias, ...before], dedupe: ['react', 'react-dom', 'i18next', 'react-i18next'] }
    return config
  },
})
