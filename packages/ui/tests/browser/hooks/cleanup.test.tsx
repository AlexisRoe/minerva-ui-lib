/*
 * Every hook that starts something ends it when the component goes away. The browser is asked, not
 * the hook: each listener, timer and observer that is still there afterwards counts.
 */
import { useDebounce } from 'minerva-ui-lib/hooks/use-debounce'
import { useEventListener } from 'minerva-ui-lib/hooks/use-event-listener'
import { useHashRoute } from 'minerva-ui-lib/hooks/use-hash-route'
import { useInitialLoading } from 'minerva-ui-lib/hooks/use-initial-loading'
import { useIntersectionObserver } from 'minerva-ui-lib/hooks/use-intersection-observer'
import { useInterval } from 'minerva-ui-lib/hooks/use-interval'
import { useKeyPress } from 'minerva-ui-lib/hooks/use-key-press'
import { useLockBodyScroll } from 'minerva-ui-lib/hooks/use-lock-body-scroll'
import { useMeasure } from 'minerva-ui-lib/hooks/use-measure'
import { useMediaQuery } from 'minerva-ui-lib/hooks/use-media-query'
import { useNetworkState } from 'minerva-ui-lib/hooks/use-network-state'
import { useNow } from 'minerva-ui-lib/hooks/use-now'
import { useOrientation } from 'minerva-ui-lib/hooks/use-orientation'
import { usePageLeave } from 'minerva-ui-lib/hooks/use-page-leave'
import { usePreferredLanguage } from 'minerva-ui-lib/hooks/use-preferred-language'
import { useSystemGround } from 'minerva-ui-lib/hooks/use-system-ground'
import { useThrottle } from 'minerva-ui-lib/hooks/use-throttle'
import { useTimeout } from 'minerva-ui-lib/hooks/use-timeout'
import { useVisibilityChange } from 'minerva-ui-lib/hooks/use-visibility-change'
import { useWindowScroll } from 'minerva-ui-lib/hooks/use-window-scroll'
import { useWindowSize } from 'minerva-ui-lib/hooks/use-window-size'
import type { ReactElement, Ref } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mount } from './render-hook.tsx'

/** What is running now, by name. */
let running: string[] = []
const start = (name: string): void => void running.push(name)
const stop = (name: string): void => {
  const index = running.indexOf(name)
  if (index !== -1) running.splice(index, 1)
}

beforeEach(() => {
  vi.useFakeTimers()
  running = []
  const known: unknown[] = []
  const id = (value: unknown): number => {
    if (!known.includes(value)) known.push(value)
    return known.indexOf(value)
  }
  // Vitest gives the window functions of its own, so the prototype alone would miss them.
  for (const target of [EventTarget.prototype, window]) {
    const { addEventListener, removeEventListener } = target
    vi.spyOn(target, 'addEventListener').mockImplementation(function (this: EventTarget, ...args: Parameters<EventTarget['addEventListener']>) {
      start(`listener ${args[0]} ${id(args[1])}`)
      addEventListener.apply(this ?? window, args)
    })
    vi.spyOn(target, 'removeEventListener').mockImplementation(function (this: EventTarget, ...args: Parameters<EventTarget['removeEventListener']>) {
      stop(`listener ${args[0]} ${id(args[1])}`)
      removeEventListener.apply(this ?? window, args)
    })
  }
  for (const Observer of [ResizeObserver, IntersectionObserver]) {
    vi.spyOn(Observer.prototype, 'observe').mockImplementation(() => start(Observer.name))
    vi.spyOn(Observer.prototype, 'disconnect').mockImplementation(() => stop(Observer.name))
  }
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const nothing = (): void => undefined

/* A hook that gives a ref returns it here. */
const hooks: Record<string, () => Ref<HTMLDivElement> | undefined> = {
  useDebounce: () => void useDebounce('a', 100),
  useEventListener: () => void useEventListener('resize', nothing, window, true),
  useHashRoute: () => void useHashRoute(),
  useInitialLoading: () => void useInitialLoading({ ready: false, minimumMs: 100 }),
  useIntersectionObserver: () => useIntersectionObserver<HTMLDivElement>()[0],
  useInterval: () => void useInterval(nothing, 100),
  useKeyPress: () => void useKeyPress('Shift'),
  useMeasure: () => useMeasure<HTMLDivElement>()[0],
  useMediaQuery: () => void useMediaQuery('(min-width: 1px)'),
  useNetworkState: () => void useNetworkState(),
  useNow: () => void useNow(100),
  useOrientation: () => void useOrientation(),
  usePageLeave: () => void usePageLeave(nothing),
  usePreferredLanguage: () => void usePreferredLanguage(),
  useSystemGround: () => void useSystemGround(),
  useThrottle: () => void useThrottle('a', 100),
  useTimeout: () => void useTimeout(nothing, 100),
  useVisibilityChange: () => void useVisibilityChange(),
  useWindowScroll: () => void useWindowScroll(),
  useWindowSize: () => void useWindowSize(),
}

function Example({ useHook }: { useHook: () => Ref<HTMLDivElement> | undefined }): ReactElement {
  return <div ref={useHook() ?? null} />
}

it.each(Object.entries(hooks))('%s leaves nothing running', (_name, useHook) => {
  // React adds its own listeners with the first render, so they come before the count.
  const { show } = mount(<p>Nothing yet</p>)
  running = []
  vi.clearAllTimers()

  show(<Example useHook={useHook} />)
  expect(running.length + vi.getTimerCount()).toBeGreaterThan(0)
  show(null)
  expect(running).toEqual([])
  expect(vi.getTimerCount()).toBe(0)
})

const useHold = (): undefined => void useLockBodyScroll()

it('useLockBodyScroll lets the page scroll again', () => {
  const { show } = mount(<Example useHook={useHold} />)
  expect(getComputedStyle(document.body).overflow).toBe('hidden')
  show(null)
  expect(getComputedStyle(document.body).overflow).toBe('visible')
})
