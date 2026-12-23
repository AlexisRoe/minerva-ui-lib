import { defineMain } from '@storybook/react-vite/node'
import tailwindcss from '@tailwindcss/vite'

// Spec section 10.1: docs, a11y and vitest addons only; no telemetry, no cloud service.
export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()]
    return config
  },
})
