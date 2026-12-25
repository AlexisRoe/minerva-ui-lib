import { useEventListener } from 'minerva-ui-lib/hooks/use-event-listener'
import { useIntersectionObserver } from 'minerva-ui-lib/hooks/use-intersection-observer'
import { useKeyPress } from 'minerva-ui-lib/hooks/use-key-press'
import { useLockBodyScroll } from 'minerva-ui-lib/hooks/use-lock-body-scroll'
import { useMeasure } from 'minerva-ui-lib/hooks/use-measure'
import { usePageLeave } from 'minerva-ui-lib/hooks/use-page-leave'
import { useWindowScroll } from 'minerva-ui-lib/hooks/use-window-scroll'
import { useWindowSize } from 'minerva-ui-lib/hooks/use-window-size'
import { act, type ReactElement, useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, renderHook, withoutAct } from './render-hook.tsx'

const own: (() => void)[] = []
/** Replaces a property of the window until the test ends. */
function pretend(name: string, value: number): void {
  const before = Object.getOwnPropertyDescriptor(window, name)
  Object.defineProperty(window, name, { value, configurable: true })
  own.push(() => before && Object.defineProperty(window, name, before))
}
afterEach(() => {
  for (const restore of own.splice(0).reverse()) restore()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function Listening({ onPress }: { onPress: () => void }): ReactElement {
  const ref = useRef<HTMLButtonElement>(null)
  useEventListener('click', onPress, ref)
  return (
    <button type="button" ref={ref} id="listening">
      Report
    </button>
  )
}

function Watched(): ReactElement {
  const [ref, entry] = useIntersectionObserver<HTMLDivElement>({ threshold: [0, 0.5] })
  return <div ref={ref}>{entry ? 'seen' : ''}</div>
}

function Measured(): ReactElement {
  const [ref, { width, height }] = useMeasure<HTMLDivElement>()
  return (
    <div ref={ref} id="measured" title={`${width} x ${height}`}>
      A
    </div>
  )
}

describe('useEventListener', () => {
  it('listens to the window', () => {
    const handler = vi.fn()
    renderHook(() => useEventListener('resize', handler))
    act(() => window.dispatchEvent(new Event('resize')))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('listens to the document', () => {
    const handler = vi.fn()
    renderHook(() => useEventListener('click', handler, document))
    act(() => document.dispatchEvent(new Event('click')))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('listens to an element', () => {
    const handler = vi.fn()
    mount(<Listening onPress={handler} />)
    act(() => document.querySelector<HTMLButtonElement>('#listening')?.click())
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('is not fooled by an element with the id "current"', () => {
    const element = document.createElement('div')
    element.id = 'current'
    document.body.append(element)
    own.push(() => element.remove())
    const handler = vi.fn()
    renderHook(() => useEventListener('resize', handler))
    act(() => window.dispatchEvent(new Event('resize')))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('calls the newest handler, and adds the listener only once, also with options written in place', () => {
    const add = vi.spyOn(window, 'addEventListener')
    const [first, second] = [vi.fn(), vi.fn()]
    const { rerender } = renderHook((handler: () => void) => useEventListener('resize', handler, window, { passive: true }), first)
    rerender(second)
    act(() => window.dispatchEvent(new Event('resize')))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    expect(add.mock.calls.filter(([name]) => name === 'resize')).toHaveLength(1)
  })

  it('passes the options on', () => {
    const add = vi.spyOn(window, 'addEventListener')
    const { signal } = new AbortController()
    renderHook(() => useEventListener('resize', () => undefined, window, { once: true, passive: false, signal }))
    renderHook(() => useEventListener('resize', () => undefined, window, true))
    expect(add.mock.calls.filter(([name]) => name === 'resize').map(([, , options]) => options)).toEqual([
      { capture: false, once: true, passive: false, signal },
      { capture: true, once: false },
    ])
  })

  it('stops when the component goes away', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() => useEventListener('resize', handler))
    unmount()
    window.dispatchEvent(new Event('resize'))
    expect(handler).not.toHaveBeenCalled()
  })
})

/** Stands in for an observer of the browser, so that a test says what it sees. */
class FakeObserver {
  static all: FakeObserver[] = []
  readonly observe = vi.fn()
  readonly disconnect = vi.fn()
  readonly report: (entries: unknown[]) => void
  readonly options: unknown
  constructor(report: (entries: unknown[]) => void, options?: unknown) {
    this.report = report
    this.options = options
    FakeObserver.all.push(this)
  }
}

describe('useIntersectionObserver', () => {
  beforeEach(() => {
    FakeObserver.all = []
    vi.stubGlobal('IntersectionObserver', FakeObserver)
  })

  it('has no entry at first', () => {
    expect(renderHook(() => useIntersectionObserver()).result.current[1]).toBeNull()
  })

  it('watches the element, and gives the newest entry', () => {
    const { result } = renderHook(() => useIntersectionObserver())
    const element = document.createElement('div')
    act(() => result.current[0](element))
    expect(FakeObserver.all).toHaveLength(1)
    expect(FakeObserver.all[0]?.observe).toHaveBeenCalledWith(element)
    expect(FakeObserver.all[0]?.options).toEqual({ threshold: [1], root: null, rootMargin: '0px' })
    const newest = { isIntersecting: true }
    act(() => FakeObserver.all[0]?.report([{ isIntersecting: false }, newest]))
    expect(result.current[1]).toBe(newest)
  })

  it('lets go of an element when it gets another one', () => {
    const { result } = renderHook(() => useIntersectionObserver())
    act(() => result.current[0](document.createElement('div')))
    act(() => result.current[0](document.createElement('div')))
    expect(FakeObserver.all).toHaveLength(2)
    expect(FakeObserver.all[0]?.disconnect).toHaveBeenCalled()
  })

  it('starts only once with a list of thresholds written in place', () => {
    mount(<Watched />)
    act(() => FakeObserver.all[0]?.report([{ isIntersecting: true }]))
    expect(FakeObserver.all).toHaveLength(1)
    expect(FakeObserver.all[0]?.options).toMatchObject({ threshold: [0, 0.5] })
  })
})

describe('useMeasure', () => {
  it('has no size at first', () => {
    expect(renderHook(() => useMeasure<HTMLDivElement>()).result.current[1]).toEqual({ width: null, height: null })
  })

  it('gives the size of the element with its padding, and follows it', async () => {
    mount(<Measured />)
    const box = document.querySelector<HTMLElement>('#measured') as HTMLElement
    Object.assign(box.style, { boxSizing: 'content-box', width: '100px', height: '50px', padding: '10px' })
    await withoutAct(async () => {
      await vi.waitFor(() => expect(box.title).toBe('120 x 70'))
      box.style.width = '200px'
      await vi.waitFor(() => expect(box.title).toBe('220 x 70'))
    })
  })

  it('lets go of an element when it gets another one', () => {
    FakeObserver.all = []
    vi.stubGlobal('ResizeObserver', FakeObserver)
    const { result } = renderHook(() => useMeasure<HTMLDivElement>())
    act(() => result.current[0](document.createElement('div')))
    act(() => result.current[0](document.createElement('div')))
    expect(FakeObserver.all).toHaveLength(2)
    expect(FakeObserver.all[0]?.disconnect).toHaveBeenCalled()
  })
})

describe('useKeyPress', () => {
  const press = (type: 'keydown' | 'keyup', key: string): void => act(() => void window.dispatchEvent(new KeyboardEvent(type, { key })))

  it('is true while the key is down', () => {
    const { result } = renderHook(() => useKeyPress('Escape'))
    expect(result.current).toBe(false)
    press('keydown', 'Escape')
    expect(result.current).toBe(true)
    press('keyup', 'Escape')
    expect(result.current).toBe(false)
  })

  it('ignores other keys', () => {
    const { result } = renderHook(() => useKeyPress('Escape'))
    press('keydown', 'Enter')
    expect(result.current).toBe(false)
  })

  it('lets the key go when the window loses the focus', () => {
    const { result } = renderHook(() => useKeyPress('Shift'))
    press('keydown', 'Shift')
    act(() => void window.dispatchEvent(new Event('blur')))
    expect(result.current).toBe(false)
  })

  it('starts again when it is told to watch another key', () => {
    const { result, rerender } = renderHook((key: string) => useKeyPress(key), 'Shift')
    press('keydown', 'Shift')
    rerender('Control')
    expect(result.current).toBe(false)
  })

  it('stops when the component goes away', () => {
    const { result, unmount } = renderHook(() => useKeyPress('Escape'))
    unmount()
    press('keydown', 'Escape')
    expect(result.current).toBe(false)
  })
})

describe('useLockBodyScroll', () => {
  afterEach(() => document.body.style.removeProperty('overflow'))

  it('holds the page while it is there, and puts back what was set before', () => {
    document.body.style.overflow = 'auto'
    const { unmount } = renderHook(() => useLockBodyScroll())
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('leaves no style behind where there was none', () => {
    renderHook(() => useLockBodyScroll()).unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('holds the page until the last one is gone, in any order', () => {
    const first = renderHook(() => useLockBodyScroll())
    const second = renderHook(() => useLockBodyScroll())
    first.unmount()
    expect(document.body.style.overflow).toBe('hidden')
    second.unmount()
    expect(document.body.style.overflow).toBe('')
  })
})

describe('usePageLeave', () => {
  const leave = (relatedTarget: EventTarget | null): void => act(() => void document.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget })))

  it('notices when the mouse leaves the page, not when it moves inside', () => {
    const onPageLeave = vi.fn()
    renderHook(() => usePageLeave(onPageLeave))
    leave(document.createElement('div'))
    expect(onPageLeave).not.toHaveBeenCalled()
    leave(null)
    expect(onPageLeave).toHaveBeenCalledTimes(1)
  })

  it('stops when the component goes away', () => {
    const onPageLeave = vi.fn()
    renderHook(() => usePageLeave(onPageLeave)).unmount()
    leave(null)
    expect(onPageLeave).not.toHaveBeenCalled()
  })
})

describe('useWindowScroll', () => {
  it('gives the position, and follows it', () => {
    pretend('scrollX', 10)
    pretend('scrollY', 20)
    const { result } = renderHook(() => useWindowScroll())
    expect(result.current[0]).toEqual({ x: 10, y: 20 })
    pretend('scrollX', 30)
    pretend('scrollY', 40)
    act(() => window.dispatchEvent(new Event('scroll')))
    expect(result.current[0]).toEqual({ x: 30, y: 40 })
  })

  it('scrolls with two numbers or with options, and refuses one number', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const { result } = renderHook(() => useWindowScroll())
    result.current[1]({ top: 0, behavior: 'smooth' })
    result.current[1](5, 15)
    expect(scrollTo.mock.calls).toEqual([[{ top: 0, behavior: 'smooth' }], [5, 15]])
    expect(() => result.current[1](5)).toThrow('scrollTo needs x and y, or an object with options.')
  })
})

describe('useWindowSize', () => {
  it('gives the size of the window, and follows it', () => {
    pretend('innerWidth', 800)
    pretend('innerHeight', 600)
    const { result } = renderHook(() => useWindowSize())
    expect(result.current).toEqual({ width: 800, height: 600 })
    pretend('innerWidth', 1024)
    pretend('innerHeight', 768)
    act(() => window.dispatchEvent(new Event('resize')))
    expect(result.current).toEqual({ width: 1024, height: 768 })
  })
})
