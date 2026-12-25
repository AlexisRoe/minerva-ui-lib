import { useCounter } from 'minerva-ui-lib/hooks/use-counter'
import { useHistoryState } from 'minerva-ui-lib/hooks/use-history-state'
import { useIsFirstRender } from 'minerva-ui-lib/hooks/use-is-first-render'
import { usePrevious } from 'minerva-ui-lib/hooks/use-previous'
import { useToggle } from 'minerva-ui-lib/hooks/use-toggle'
import { act, type ReactElement, StrictMode } from 'react'
import { describe, expect, it } from 'vitest'
import { mount, renderHook } from './render-hook.tsx'

function FirstRender({ seen }: { seen: boolean[] }): ReactElement | null {
  seen.push(useIsFirstRender())
  return null
}

describe('useCounter', () => {
  it('starts at 0 by default', () => {
    expect(renderHook(() => useCounter()).result.current[0]).toBe(0)
  })

  it('starts at the given number', () => {
    expect(renderHook(() => useCounter(5)).result.current[0]).toBe(5)
  })

  it('counts up and down', () => {
    const { result } = renderHook(() => useCounter(5))
    act(() => result.current[1].increment())
    expect(result.current[0]).toBe(6)
    act(() => result.current[1].decrement())
    expect(result.current[0]).toBe(5)
  })

  it('stops at max', () => {
    const { result } = renderHook(() => useCounter(5, { max: 5 }))
    act(() => result.current[1].increment())
    expect(result.current[0]).toBe(5)
  })

  it('stops at min', () => {
    const { result } = renderHook(() => useCounter(0, { min: 0 }))
    act(() => result.current[1].decrement())
    expect(result.current[0]).toBe(0)
  })

  it('sets a number inside the limits, and ignores one outside', () => {
    const { result } = renderHook(() => useCounter(0, { min: 0, max: 10 }))
    act(() => result.current[1].set(7))
    expect(result.current[0]).toBe(7)
    act(() => result.current[1].set(20))
    expect(result.current[0]).toBe(7)
  })

  it('goes back to the first number', () => {
    const { result } = renderHook(() => useCounter(3))
    act(() => result.current[1].increment())
    act(() => result.current[1].reset())
    expect(result.current[0]).toBe(3)
  })

  it('throws when the first number is outside the limits', () => {
    expect(() => renderHook(() => useCounter(-1, { min: 0 }))).toThrow('The counter starts at -1, which is less than its min of 0.')
    expect(() => renderHook(() => useCounter(11, { max: 10 }))).toThrow('The counter starts at 11, which is more than its max of 10.')
  })
})

describe('useToggle', () => {
  it('is off by default, and takes a first value', () => {
    expect(renderHook(() => useToggle()).result.current[0]).toBe(false)
    expect(renderHook(() => useToggle(true)).result.current[0]).toBe(true)
  })

  it('turns around without an argument', () => {
    const { result } = renderHook(() => useToggle(false))
    act(() => result.current[1]())
    expect(result.current[0]).toBe(true)
    act(() => result.current[1]())
    expect(result.current[0]).toBe(false)
  })

  it('sets what it is told', () => {
    const { result } = renderHook(() => useToggle(false))
    act(() => result.current[1](true))
    act(() => result.current[1](true))
    expect(result.current[0]).toBe(true)
  })
})

describe('useHistoryState', () => {
  it('starts with the first value and no steps', () => {
    const { result } = renderHook(() => useHistoryState('a'))
    expect(result.current).toMatchObject({ state: 'a', canUndo: false, canRedo: false })
  })

  it('goes back and forward', () => {
    const { result } = renderHook(() => useHistoryState('a'))
    act(() => result.current.set('b'))
    expect(result.current).toMatchObject({ state: 'b', canUndo: true })
    act(() => result.current.undo())
    expect(result.current).toMatchObject({ state: 'a', canUndo: false, canRedo: true })
    act(() => result.current.redo())
    expect(result.current).toMatchObject({ state: 'b', canRedo: false })
  })

  it('forgets every step', () => {
    const { result } = renderHook(() => useHistoryState('a'))
    act(() => result.current.set('b'))
    act(() => result.current.set('c'))
    act(() => result.current.clear())
    expect(result.current).toMatchObject({ state: 'a', canUndo: false, canRedo: false })
  })

  it('makes no step for the same value', () => {
    const { result } = renderHook(() => useHistoryState('a'))
    act(() => result.current.set('a'))
    expect(result.current.canUndo).toBe(false)
  })

  it('does nothing when there is no step', () => {
    const { result } = renderHook(() => useHistoryState('a'))
    act(() => result.current.undo())
    expect(result.current.state).toBe('a')
    act(() => result.current.redo())
    expect(result.current.state).toBe('a')
  })

  it('stops at the first and the last value when called twice in one event', () => {
    const { result } = renderHook(() => useHistoryState('a'))
    act(() => result.current.set('b'))
    const { undo, redo } = result.current
    act(() => {
      undo()
      undo()
    })
    expect(result.current).toMatchObject({ state: 'a', canUndo: false, canRedo: true })
    act(() => {
      redo()
      redo()
      result.current.redo()
    })
    expect(result.current).toMatchObject({ state: 'b', canUndo: true, canRedo: false })
  })
})

describe('usePrevious', () => {
  it('is null before the first change', () => {
    expect(renderHook(() => usePrevious(1)).result.current).toBeNull()
  })

  it('gives the value before the last change', () => {
    const { result, rerender } = renderHook((value: number) => usePrevious(value), 1)
    rerender(2)
    expect(result.current).toBe(1)
    rerender(3)
    expect(result.current).toBe(2)
  })

  it('stays the same while the value does', () => {
    const { result, rerender } = renderHook((value: number) => usePrevious(value), 1)
    rerender(2)
    rerender(2)
    expect(result.current).toBe(1)
  })

  it('can watch NaN, which differs from itself', () => {
    const { result, rerender } = renderHook((value: number) => usePrevious(value), Number.NaN)
    expect(result.current).toBeNull()
    rerender(1)
    expect(result.current).toBeNaN()
  })
})

describe('useIsFirstRender', () => {
  it('is true in the first render, and renders nothing again', () => {
    const { results } = renderHook(() => useIsFirstRender())
    expect(results).toEqual([true])
  })

  it('is false in every later one', () => {
    const { result, rerender } = renderHook(() => useIsFirstRender())
    rerender()
    expect(result.current).toBe(false)
    rerender()
    expect(result.current).toBe(false)
  })

  it('gives the same answer when React renders twice to find mistakes', () => {
    const seen: boolean[] = []
    mount(
      <StrictMode>
        <FirstRender seen={seen} />
      </StrictMode>,
    )
    expect(seen.slice(0, 2)).toEqual([true, true])
  })
})
