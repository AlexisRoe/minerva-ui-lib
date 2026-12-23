import { defineConfig, type UserConfig } from 'tsdown'

// Spec section 4, "Build". Do not set dts: { oxc: true }: tsdown 0.23.11 crashes on it.
const config: UserConfig = defineConfig({
  entry: ['src/**/*.{ts,tsx}', '!src/**/*.stories.tsx', '!src/**/*.test.{ts,tsx}'],
  format: 'esm',
  unbundle: true,
  dts: true,
  clean: true,
  publint: { strict: true },
  attw: { profile: 'esm-only', level: 'error' },
})

export default config
