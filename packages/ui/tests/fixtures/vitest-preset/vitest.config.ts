import { defineMinervaTestConfig } from '../../../src/vitest/index.ts'

export default defineMinervaTestConfig({ overrides: { root: import.meta.dirname } })
