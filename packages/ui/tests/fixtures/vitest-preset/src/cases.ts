import { afterEach, expect, it, vi } from 'vitest'
import { createI18n } from '../../../../src/i18n/index.ts'

/** Run in both projects by ../../../vitest-preset.test.ts. The name says what must happen. */
export function cases(): void {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fails: console.error', () => {
    console.error('oops')
  })

  it('fails: missing translation', () => {
    createI18n({ languages: ['en'], fallback: 'en' }).t('nope')
  })

  it('fails: unhandled request, although the code catches it', async () => {
    await fetch('https://api.example.com/reports').catch(() => undefined)
  })

  it('passes: a plain test', () => {
    expect(1).toBe(1)
  })

  it('passes: an expected console.error', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    console.error('expected')
    expect(log).toHaveBeenCalledOnce()
  })

  it('passes: a mocked request', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'))
    expect(await (await fetch('https://api.example.com/reports')).text()).toBe('ok')
  })
}
