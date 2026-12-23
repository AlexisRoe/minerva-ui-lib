import { expect, it } from 'vitest'
import { cases } from './cases.ts'

cases()

it('passes: runs in Node', () => {
  expect(typeof document).toBe('undefined')
})
