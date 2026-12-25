import { useGround } from 'minerva-ui-lib/app'
import { useBuildInfo } from 'minerva-ui-lib/hooks/use-build-info'
import { useInitialLoading } from 'minerva-ui-lib/hooks/use-initial-loading'
import { useLanguage } from 'minerva-ui-lib/hooks/use-language'
import { useSystemGround } from 'minerva-ui-lib/hooks/use-system-ground'
import { type CreateI18nOptions, createI18n, type I18n } from 'minerva-ui-lib/i18n'
import { act, type ReactElement } from 'react'
import { I18nextProvider, useTranslation } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cdp } from 'vitest/browser'
import { mount, renderHook, withoutAct } from './render-hook.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { features: { name: string; value: string }[] }) => Promise<unknown>
}
/** Sets what the system asks for, in Chromium itself, and waits until the page has heard of it. */
const system = (...features: [name: 'prefers-color-scheme' | 'prefers-reduced-motion', value: string][]): Promise<void> =>
  withoutAct(async () => {
    await (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { features: features.map(([name, value]) => ({ name, value })) })
    // The browser tells the page with the next frame, and React answers after it.
    for (let frame = 0; frame < 3; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
  })

afterEach(async () => {
  vi.useRealTimers()
  await system()
})

let current: ReturnType<typeof useLanguage>

function Greeting(): ReactElement {
  current = useLanguage()
  return <p id="greeting">{useTranslation().t('hello')}</p>
}

function App(): null {
  useSystemGround()
  return null
}

function Inspect(): null {
  useGround('night')
  return null
}

describe('useLanguage', () => {
  const texts = (hello: string) => ({ app: { hello } })
  /** An app whose languages all have the text of the example, unless a test brings its own. */
  const app = (options: Pick<CreateI18nOptions, 'languages' | 'resources'>, language: string): I18n =>
    createI18n({ resources: Object.fromEntries(options.languages.map((code) => [code, texts('Hello')])), ...options, fallback: 'en', language })
  const show = (i18n: I18n): void =>
    void mount(
      <I18nextProvider i18n={i18n}>
        <Greeting />
      </I18nextProvider>,
    )
  const greeting = (): string | null | undefined => document.getElementById('greeting')?.textContent

  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  it("lists exactly the app's languages, in its order, each by its own name", () => {
    show(app({ languages: ['es', 'en', 'de'] }, 'de'))
    expect(current.language).toBe('de')
    expect(current.options).toEqual([
      { code: 'es', nativeName: 'Español' },
      { code: 'en', nativeName: 'English' },
      { code: 'de', nativeName: 'Deutsch' },
    ])
  })

  it('shows the code of a language the browser has no name for', () => {
    show(app({ languages: ['en', 'not_a_language'] }, 'en'))
    expect(current.options[1]).toEqual({ code: 'not_a_language', nativeName: 'not_a_language' })
  })

  it('switches the texts and the language of the page', async () => {
    show(app({ languages: ['en', 'de'], resources: { en: texts('Hello'), de: texts('Hallo') } }, 'en'))
    expect([greeting(), document.documentElement.lang]).toEqual(['Hello', 'en'])
    const { options, setLanguage } = current
    await act(() => setLanguage('de'))
    expect([greeting(), document.documentElement.lang, current.language]).toEqual(['Hallo', 'de', 'de'])
    // The same on every render, so a memoised list does not start again.
    expect(current.options).toBe(options)
    expect(current.setLanguage).toBe(setLanguage)
  })

  it('stays in the old language until one that is loaded on demand has arrived', async () => {
    const { promise, resolve: arrive } = Promise.withResolvers<ReturnType<typeof texts>>()
    const de = () => promise
    show(app({ languages: ['en', 'de'], resources: { en: texts('Hello'), de } }, 'en'))
    let changed = Promise.resolve()
    act(() => {
      changed = current.setLanguage('de')
    })
    expect([greeting(), document.documentElement.lang, current.language]).toEqual(['Hello', 'en', 'en'])
    await act(async () => {
      arrive(texts('Hallo'))
      await changed
    })
    expect([greeting(), document.documentElement.lang, current.language]).toEqual(['Hallo', 'de', 'de'])
  })

  it('follows a change made elsewhere', async () => {
    const i18n = app({ languages: ['en', 'de'] }, 'en')
    show(i18n)
    await act(async () => void (await i18n.changeLanguage('de')))
    expect(current.language).toBe('de')
  })

  it('shows the fallback for a language the app does not have', async () => {
    show(app({ languages: ['en', 'de'] }, 'de'))
    await act(() => current.setLanguage('fr'))
    expect([document.documentElement.lang, current.language]).toEqual(['en', 'en'])
  })

  it("writes nothing to the browser's storage", async () => {
    show(app({ languages: ['en', 'de'] }, 'en'))
    const cookies = document.cookie
    await act(() => current.setLanguage('de'))
    expect([window.localStorage.length, window.sessionStorage.length, document.cookie]).toEqual([0, 0, cookies])
  })

  it('stops listening when the component goes away', () => {
    const i18n = app({ languages: ['en'] }, 'en')
    const off = vi.spyOn(i18n, 'off')
    const { show: replace } = mount(
      <I18nextProvider i18n={i18n}>
        <Greeting />
      </I18nextProvider>,
    )
    off.mockClear()
    replace(null)
    expect(off).toHaveBeenCalledWith('languageChanged', expect.any(Function))
  })

  it('says what is missing without the texts of the app', () => {
    expect(() => renderHook(() => useLanguage())).toThrow(/createI18n.*MinervaProviders/)
  })
})

describe('useInitialLoading', () => {
  const start = { ready: false, minimumMs: 1500, fadeMs: 300 }
  const load = (props: Parameters<typeof useInitialLoading>[0]) => renderHook((given: typeof props) => useInitialLoading(given), props)
  const wait = (ms: number): void => act(() => void vi.advanceTimersByTime(ms))

  beforeEach(async () => {
    await system(['prefers-reduced-motion', 'no-preference'])
    vi.useFakeTimers()
  })

  it('covers the page at first', () => {
    expect(load(start).result.current).toEqual({ phase: 'covering', covering: true })
  })

  it('waits for the minimum time when the content is ready first', () => {
    const { result } = load({ ...start, ready: true })
    wait(1499)
    expect(result.current.phase).toBe('covering')
    wait(1)
    expect(result.current).toEqual({ phase: 'leaving', covering: false })
  })

  it('waits for the content when the minimum time has passed first', () => {
    const { result, rerender } = load(start)
    wait(4500)
    expect(result.current.phase).toBe('covering')
    rerender({ ...start, ready: true })
    expect(result.current.phase).toBe('leaving')
  })

  it('is gone once the fade is over', () => {
    const { result } = load({ ...start, ready: true })
    wait(1500)
    wait(299)
    expect(result.current.phase).toBe('leaving')
    wait(1)
    expect(result.current).toEqual({ phase: 'gone', covering: false })
  })

  it('never goes back when the content is loaded again', () => {
    const { result, results, rerender } = load({ ...start, ready: true })
    wait(1500)
    rerender(start)
    expect(result.current.phase).toBe('leaving')
    wait(300)
    rerender({ ...start, ready: true })
    rerender(start)
    wait(5000)
    expect(result.current.phase).toBe('gone')
    expect([...new Set(results.map(({ phase }) => phase))]).toEqual(['covering', 'leaving', 'gone'])
  })

  it('skips the fade with reduced motion', async () => {
    vi.useRealTimers()
    await system(['prefers-reduced-motion', 'reduce'])
    vi.useFakeTimers()
    const { result, results } = load({ ...start, ready: true })
    wait(1500)
    expect(result.current.phase).toBe('gone')
    expect(results.map(({ phase }) => phase)).not.toContain('leaving')
  })

  it('never covers when there is nothing to wait for', () => {
    expect(load({ ready: true }).results.map(({ phase }) => phase)).not.toContain('leaving')
    expect(load({ ready: true }).result.current.phase).toBe('gone')
  })

  it.each([
    ['covering', 0],
    ['leaving', 1500],
  ])('clears its timer when the component goes away while %s', (phase, ms) => {
    const { result, unmount } = load({ ...start, ready: true })
    wait(ms)
    expect(result.current.phase).toBe(phase)
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('useBuildInfo', () => {
  it('says unknown when the build recorded nothing, as in a test', () => {
    expect(renderHook(() => useBuildInfo()).result.current).toEqual({ version: 'unknown', commit: 'unknown', commitUrl: null, builtAt: 'unknown' })
  })
})

describe('useSystemGround', () => {
  beforeEach(() => void delete document.documentElement.dataset.ground)
  const ground = (): string | undefined => document.documentElement.dataset.ground

  it.each([
    ['dark', 'night', 'light', 'paper'],
    ['light', 'paper', 'dark', 'night'],
  ])('starts in the %s mode of the system and follows a change', async (first, firstGround, second, secondGround) => {
    await system(['prefers-color-scheme', first])
    document.documentElement.dataset.ground = 'system'
    const { result, results, unmount } = renderHook(() => useSystemGround())
    expect(results).not.toContain(secondGround)
    expect([result.current, ground()]).toEqual([firstGround, firstGround])
    await system(['prefers-color-scheme', second])
    expect([result.current, ground()]).toEqual([secondGround, secondGround])
    unmount()
    expect(ground()).toBe('system')
  })

  it('leaves no ground behind where there was none', () => {
    const { unmount } = renderHook(() => useSystemGround())
    expect(ground()).toBeDefined()
    unmount()
    expect(ground()).toBeUndefined()
  })

  it('gives way to the ground of a view, and comes back after it', async () => {
    await system(['prefers-color-scheme', 'light'])
    const { show } = mount([<App key="app" />])
    show([<App key="app" />, <Inspect key="view" />])
    expect(ground()).toBe('night')
    show([<App key="app" />])
    expect(ground()).toBe('paper')
  })

  it('is light where the browser cannot tell', () => {
    vi.stubGlobal('matchMedia', undefined)
    try {
      expect(renderHook(() => useSystemGround()).result.current).toBe('paper')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it("writes nothing to the browser's storage", async () => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    await system(['prefers-color-scheme', 'dark'])
    renderHook(() => useSystemGround())
    expect([window.localStorage.length, window.sessionStorage.length]).toEqual([0, 0])
  })
})
