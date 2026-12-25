import { useDebounce } from 'minerva-ui-lib/hooks/use-debounce'
import { useInterval } from 'minerva-ui-lib/hooks/use-interval'
import { useNow } from 'minerva-ui-lib/hooks/use-now'
import { useThrottle } from 'minerva-ui-lib/hooks/use-throttle'
import { useTimeout } from 'minerva-ui-lib/hooks/use-timeout'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from './render-hook.tsx'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(1000)
})
afterEach(() => {
  vi.useRealTimers()
})
const wait = (ms: number): void => act(() => void vi.advanceTimersByTime(ms))

describe('useDebounce', () => {
  it('gives the first value at once', () => {
    expect(renderHook(() => useDebounce('a', 200)).result.current).toBe('a')
  })

  it('waits until the value has stayed the same', () => {
    const { result, rerender } = renderHook((value: string) => useDebounce(value, 200), 'a')
    rerender('b')
    wait(199)
    expect(result.current).toBe('a')
    wait(1)
    expect(result.current).toBe('b')
  })

  it('starts to wait again with each change', () => {
    const { result, rerender } = renderHook((value: string) => useDebounce(value, 200), 'a')
    rerender('b')
    wait(100)
    rerender('c')
    wait(100)
    expect(result.current).toBe('a')
    wait(100)
    expect(result.current).toBe('c')
  })
})

describe('useThrottle', () => {
  it('gives the first value at once', () => {
    expect(renderHook(() => useThrottle('a', 200)).result.current).toBe('a')
  })

  it('updates once the interval is over, not before', () => {
    const { result, rerender } = renderHook((value: string) => useThrottle(value, 200), 'a')
    rerender('b')
    wait(100)
    expect(result.current).toBe('a')
    wait(100)
    expect(result.current).toBe('b')
  })

  it('leaves out what comes too fast, and ends with the last value', () => {
    const { result, rerender } = renderHook((value: string) => useThrottle(value, 200), 'a')
    rerender('b')
    wait(200)
    expect(result.current).toBe('b')
    rerender('c')
    wait(50)
    rerender('d')
    expect(result.current).toBe('b')
    wait(200)
    expect(result.current).toBe('d')
  })

  it('keeps updating while the value changes all the time', () => {
    const { results, rerender } = renderHook((value: number) => useThrottle(value, 200), 0)
    for (let value = 1; value <= 20; value++) {
      rerender(value)
      wait(50)
    }
    expect([...new Set(results)]).toHaveLength(6)
  })
})

describe.each([
  ['useDebounce', useDebounce],
  ['useThrottle', useThrottle],
])('%s', (_name, useSlow) => {
  it('hands on a function without calling it', () => {
    const [first, second] = [vi.fn(), vi.fn()]
    const { result, rerender } = renderHook((value: () => void) => useSlow(value, 200), first)
    expect(result.current).toBe(first)
    rerender(second)
    wait(200)
    expect(result.current).toBe(second)
    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()
  })
})

describe('useInterval', () => {
  it('calls again and again', () => {
    const callback = vi.fn()
    renderHook(() => useInterval(callback, 1000))
    wait(3000)
    expect(callback).toHaveBeenCalledTimes(3)
  })

  it('does nothing with null', () => {
    const callback = vi.fn()
    renderHook(() => useInterval(callback, null))
    wait(5000)
    expect(callback).not.toHaveBeenCalled()
  })

  it('calls the newest function, and does not start again for it', () => {
    const [first, second] = [vi.fn(), vi.fn()]
    const { rerender } = renderHook((callback: () => void) => useInterval(callback, 1000), first)
    wait(600)
    rerender(second)
    wait(400)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('stops when the component goes away', () => {
    const callback = vi.fn()
    renderHook(() => useInterval(callback, 1000)).unmount()
    wait(3000)
    expect(callback).not.toHaveBeenCalled()
  })
})

describe('useTimeout', () => {
  it('calls once', () => {
    const callback = vi.fn()
    renderHook(() => useTimeout(callback, 1000))
    wait(999)
    expect(callback).not.toHaveBeenCalled()
    wait(2000)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('does nothing with null', () => {
    const callback = vi.fn()
    renderHook(() => useTimeout(callback, null))
    wait(5000)
    expect(callback).not.toHaveBeenCalled()
  })

  it('calls the newest function', () => {
    const [first, second] = [vi.fn(), vi.fn()]
    const { rerender } = renderHook((callback: () => void) => useTimeout(callback, 1000), first)
    rerender(second)
    wait(1000)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('stops when the component goes away', () => {
    const callback = vi.fn()
    renderHook(() => useTimeout(callback, 1000)).unmount()
    wait(1000)
    expect(callback).not.toHaveBeenCalled()
  })
})

describe('useNow', () => {
  it('gives the time, and looks again after each interval', () => {
    const { result } = renderHook(() => useNow(500))
    expect(result.current).toBe(1000)
    wait(500)
    expect(result.current).toBe(1500)
  })

  it('stands still with null', () => {
    const { result } = renderHook(() => useNow(null))
    wait(5000)
    expect(result.current).toBe(1000)
  })
})
