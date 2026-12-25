import { useCopyToClipboard } from 'minerva-ui-lib/hooks/use-copy-to-clipboard'
import { useDownload } from 'minerva-ui-lib/hooks/use-download'
import { navigate, scrollToTop, useHashRoute } from 'minerva-ui-lib/hooks/use-hash-route'
import { useMediaQuery } from 'minerva-ui-lib/hooks/use-media-query'
import { type NetworkState, useNetworkState } from 'minerva-ui-lib/hooks/use-network-state'
import { useOrientation } from 'minerva-ui-lib/hooks/use-orientation'
import { usePreferredLanguage } from 'minerva-ui-lib/hooks/use-preferred-language'
import { useVisibilityChange } from 'minerva-ui-lib/hooks/use-visibility-change'
import { act, type ReactElement, StrictMode, useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, renderHook, withoutAct } from './render-hook.tsx'

/** Replaces a property of the browser until the test ends. */
const own: (() => void)[] = []
function pretend(target: object, name: string, value: unknown): void {
  Object.defineProperty(target, name, { value, configurable: true })
  own.push(() => Reflect.deleteProperty(target, name))
}
afterEach(() => {
  for (const restore of own.splice(0)) restore()
  vi.restoreAllMocks()
})

function CopyButton({ seen }: { seen: string[] }): ReactElement {
  const [state, copy] = useCopyToClipboard()
  useEffect(() => void seen.push(state), [state, seen])
  return (
    <button type="button" id="copy" onClick={() => void copy('Report 4711')}>
      Copy
    </button>
  )
}

function Status({ seen }: { seen: NetworkState[] }): null {
  seen.push(useNetworkState())
  return null
}

describe('useCopyToClipboard', () => {
  const setClipboard = (writeText: (text: string) => Promise<void>): void => pretend(navigator, 'clipboard', { writeText })

  it('is idle before anything is copied', () => {
    expect(renderHook(() => useCopyToClipboard()).result.current[0]).toBe('idle')
  })

  it('copies the text and says so', async () => {
    const writeText = vi.fn(async () => undefined)
    setClipboard(writeText)
    const { result } = renderHook(() => useCopyToClipboard())
    await expect(act(() => result.current[1]('Report 4711'))).resolves.toBe('copied')
    expect(writeText.mock.calls).toEqual([['Report 4711']])
    expect(result.current[0]).toBe('copied')
  })

  it('says that it failed when the browser refuses, and does not go around it', async () => {
    setClipboard(() => Promise.reject(new DOMException('Denied', 'NotAllowedError')))
    const old = vi.spyOn(document, 'execCommand').mockReturnValue(true)
    const { result } = renderHook(() => useCopyToClipboard())
    await expect(act(() => result.current[1]('Report 4711'))).resolves.toBe('failed')
    expect(result.current[0]).toBe('failed')
    expect(old).not.toHaveBeenCalled()
  })

  describe('without the Clipboard API', () => {
    beforeEach(() => pretend(navigator, 'clipboard', undefined))

    it('copies exactly the text the old way, and leaves nothing behind', async () => {
      const text = 'First line\n  second <b>line</b>'
      let selected: string | undefined
      vi.spyOn(document, 'execCommand').mockImplementation(() => {
        const area = document.activeElement as HTMLTextAreaElement
        selected = area.value.slice(area.selectionStart, area.selectionEnd)
        return true
      })
      const { result } = renderHook(() => useCopyToClipboard())
      await expect(act(() => result.current[1](text))).resolves.toBe('copied')
      expect(selected).toBe(text)
      expect(result.current[0]).toBe('copied')
      expect(document.querySelector('textarea')).toBeNull()
    })

    it.each([
      ['answers no', () => false],
      [
        'throws',
        () => {
          throw new Error('Not supported')
        },
      ],
    ])('says that it failed when the old way %s', async (_what, answer) => {
      vi.spyOn(document, 'execCommand').mockImplementation(answer)
      const { result } = renderHook(() => useCopyToClipboard())
      await expect(act(() => result.current[1]('Report 4711'))).resolves.toBe('failed')
      expect(result.current[0]).toBe('failed')
      expect(document.querySelector('textarea')).toBeNull()
    })

    it('gives the focus back to the button', async () => {
      vi.spyOn(document, 'execCommand').mockReturnValue(true)
      const button = document.createElement('button')
      document.body.append(button)
      button.focus()
      const { result } = renderHook(() => useCopyToClipboard())
      await act(() => result.current[1]('Report 4711'))
      expect(document.activeElement).toBe(button)
      button.remove()
    })
  })

  it.each([
    ['with', { writeText: async () => undefined }],
    ['without', undefined],
  ])('is idle in between %s the Clipboard API, so that pressing twice says it twice', async (_what, clipboard) => {
    pretend(navigator, 'clipboard', clipboard)
    vi.spyOn(document, 'execCommand').mockReturnValue(true)
    const seen: string[] = []
    mount(<CopyButton seen={seen} />)
    await withoutAct(async () => {
      for (const times of [1, 2]) {
        document.querySelector<HTMLButtonElement>('#copy')?.click()
        await vi.waitFor(() => expect(seen.filter((state) => state === 'copied')).toHaveLength(times))
      }
    })
    expect(seen).toEqual(['idle', 'copied', 'idle', 'copied'])
  })

  it('shows the result of the last try, even if an earlier one ends later', async () => {
    const first = Promise.withResolvers<void>()
    setClipboard((text) => (text === 'slow' ? first.promise : Promise.resolve()))
    const { result } = renderHook(() => useCopyToClipboard())
    const slow = result.current[1]('slow')
    await act(() => result.current[1]('fast'))
    await act(async () => {
      first.reject(new Error('Denied'))
      await expect(slow).resolves.toBe('failed')
    })
    expect(result.current[0]).toBe('copied')
  })
})

describe('useDownload', () => {
  it('saves a file with its name, content and type, and tidies up', async () => {
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
    const revoke = vi.spyOn(URL, 'revokeObjectURL')
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    const { result, rerender } = renderHook(() => useDownload())
    const first = result.current
    rerender()
    expect(result.current).toBe(first)

    result.current('{"a":1}', 'data.json', 'application/json')
    const blob = create.mock.calls[0]?.[0] as Blob
    expect(blob.type).toBe('application/json')
    expect(await blob.text()).toBe('{"a":1}')
    expect(click).toHaveBeenCalledTimes(1)
    expect(click.mock.contexts[0]).toMatchObject({ download: 'data.json' })
    expect(revoke).toHaveBeenCalledWith('blob:test')
    expect(document.querySelector('a[download]')).toBeNull()
  })

  it('hands on a Blob as it is', () => {
    const create = vi.spyOn(URL, 'createObjectURL')
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    const blob = new Blob(['x'], { type: 'text/csv' })
    renderHook(() => useDownload()).result.current(blob, 'x.csv')
    expect(create).toHaveBeenCalledWith(blob)
  })
})

describe('useHashRoute', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  })
  afterEach(() => window.history.replaceState(null, '', window.location.pathname + window.location.search))

  it('gives the hash without its #', () => {
    window.location.hash = '#/lessons/3'
    expect(renderHook(() => useHashRoute()).result.current).toBe('/lessons/3')
  })

  it('takes a parser of your own', () => {
    window.location.hash = '#/lessons/3'
    expect(renderHook(() => useHashRoute((hash) => hash.split('/').length)).result.current).toBe(3)
  })

  it('follows navigate, which adds a missing #', () => {
    const { result } = renderHook(() => useHashRoute())
    act(() => {
      navigate('/exam')
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(window.location.hash).toBe('#/exam')
    expect(result.current).toBe('/exam')
  })

  it('never leaves the page, whatever the route is', () => {
    const { origin, pathname } = window.location
    navigate('javascript:alert(1)')
    navigate('//evil.example/')
    expect(window.location).toMatchObject({ origin, pathname, hash: '#//evil.example/' })
  })

  /** Three boxes that scroll, one inside the other, each scrolled down. */
  function scrolled(): HTMLElement[] {
    const boxes = ['div', 'main', 'main'].map((tag) => document.createElement(tag))
    boxes.reduce<HTMLElement>((parent, box) => {
      box.style.height = '100px'
      box.style.overflow = 'auto'
      const tall = document.createElement('div')
      tall.style.height = '1000px'
      box.append(tall)
      parent.append(box)
      return box
    }, document.body)
    for (const box of boxes) box.scrollTop = 50
    own.push(() => boxes[0]?.remove())
    return boxes
  }

  it('shows a new route from the top, unless told otherwise', () => {
    const boxes = scrolled()
    navigate('/a', { scrollToTop: false })
    expect(boxes.map((box) => box.scrollTop)).toEqual([50, 50, 50])
    navigate('/b')
    expect(boxes.map((box) => box.scrollTop)).toEqual([0, 0, 0])
  })

  it('scrollToTop does the same without a new route', () => {
    const boxes = scrolled()
    scrollToTop()
    expect(boxes.map((box) => box.scrollTop)).toEqual([0, 0, 0])
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })
})

describe('useNetworkState', () => {
  const wifi = { downlink: 10, downlinkMax: 20, effectiveType: '4g', rtt: 50, saveData: false, type: 'wifi' }
  const connect = (values: Partial<NetworkState> = {}): EventTarget => {
    const connection = Object.assign(new EventTarget(), wifi, values)
    pretend(navigator, 'connection', connection)
    return connection
  }

  it('gives what the browser knows', () => {
    connect()
    pretend(navigator, 'onLine', true)
    expect(renderHook(() => useNetworkState()).result.current).toEqual({ online: true, ...wifi })
  })

  it('notices when the device goes offline', () => {
    connect()
    const { result } = renderHook(() => useNetworkState())
    pretend(navigator, 'onLine', false)
    act(() => window.dispatchEvent(new Event('offline')))
    expect(result.current.online).toBe(false)
  })

  it('notices when the connection gets slower', () => {
    const connection = connect()
    const { result } = renderHook(() => useNetworkState())
    act(() => {
      Object.assign(connection, { effectiveType: '2g' })
      connection.dispatchEvent(new Event('change'))
    })
    expect(result.current.effectiveType).toBe('2g')
  })

  it('gives null for what a browser does not say', () => {
    pretend(navigator, 'connection', undefined)
    const { online: _online, ...rest } = renderHook(() => useNetworkState()).result.current
    expect(Object.values(rest)).toEqual([null, null, null, null, null, null])
  })

  it('is one object for the whole page until something changes', () => {
    connect()
    const a = renderHook(() => useNetworkState())
    const b = renderHook(() => useNetworkState())
    a.rerender()
    expect(a.results.every((state) => state === b.result.current)).toBe(true)
  })

  it('gives both renders of React’s strict mode the same object', () => {
    connect()
    const seen: NetworkState[] = []
    mount(
      <StrictMode>
        <Status seen={seen} />
        <Status seen={seen} />
      </StrictMode>,
    )
    expect(new Set(seen).size).toBe(1)
  })
})

describe('useOrientation', () => {
  const turn = (angle: number, type: string, target: EventTarget = new EventTarget()): EventTarget => {
    pretend(window.screen, 'orientation', Object.assign(target, { angle, type }))
    return target
  }

  it('gives the angle and the kind', () => {
    turn(0, 'landscape-primary')
    expect(renderHook(() => useOrientation()).result.current).toEqual({ angle: 0, type: 'landscape-primary' })
  })

  it('notices when the device is turned', () => {
    const orientation = turn(0, 'landscape-primary')
    const { result } = renderHook(() => useOrientation())
    act(() => {
      turn(90, 'portrait-primary', orientation)
      orientation.dispatchEvent(new Event('change'))
    })
    expect(result.current).toEqual({ angle: 90, type: 'portrait-primary' })
  })

  it('gives the angle in an old browser', () => {
    pretend(window.screen, 'orientation', undefined)
    pretend(window, 'orientation', 90)
    const { result } = renderHook(() => useOrientation())
    expect(result.current).toEqual({ angle: 90, type: 'unknown' })
    pretend(window, 'orientation', 0)
    act(() => window.dispatchEvent(new Event('orientationchange')))
    expect(result.current.angle).toBe(0)
  })
})

describe('usePreferredLanguage', () => {
  it('gives the language of the browser, and follows it', () => {
    pretend(navigator, 'language', 'en-US')
    const { result } = renderHook(() => usePreferredLanguage())
    expect(result.current).toBe('en-US')
    pretend(navigator, 'language', 'de-DE')
    act(() => window.dispatchEvent(new Event('languagechange')))
    expect(result.current).toBe('de-DE')
  })
})

describe('useVisibilityChange', () => {
  it('is true while the page can be seen, and false in the background', () => {
    pretend(document, 'visibilityState', 'visible')
    const { result } = renderHook(() => useVisibilityChange())
    expect(result.current).toBe(true)
    pretend(document, 'visibilityState', 'hidden')
    act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(result.current).toBe(false)
  })
})

describe('useMediaQuery', () => {
  /** A window whose answer the test changes. */
  function pretendWindow(matches: boolean): (next: boolean) => void {
    const list = Object.assign(new EventTarget(), { matches })
    vi.spyOn(window, 'matchMedia').mockReturnValue(list as unknown as MediaQueryList)
    return (next) => {
      list.matches = next
      list.dispatchEvent(new Event('change'))
    }
  }

  it('says whether the window matches', () => {
    expect(renderHook(() => useMediaQuery('(min-width: 1px)')).result.current).toBe(true)
    expect(renderHook(() => useMediaQuery('(max-width: 1px)')).result.current).toBe(false)
  })

  it('follows a change', () => {
    const change = pretendWindow(false)
    const { result } = renderHook(() => useMediaQuery('(min-width: 48rem)'))
    act(() => change(true))
    expect(result.current).toBe(true)
    act(() => change(false))
    expect(result.current).toBe(false)
  })

  it('follows another query', () => {
    const { result, rerender } = renderHook((query: string) => useMediaQuery(query), '(min-width: 1px)')
    rerender('(max-width: 1px)')
    expect(result.current).toBe(false)
  })

  it('gives `initial` in a browser without matchMedia, and does not throw', () => {
    pretend(window, 'matchMedia', undefined)
    expect(renderHook(() => useMediaQuery('(min-width: 1px)', false)).result.current).toBe(false)
    expect(renderHook(() => useMediaQuery('(max-width: 1px)', true)).result.current).toBe(true)
    // What Sidebar relies on: the wide layout.
    expect(renderHook(() => useMediaQuery('(max-width: 1px)')).result.current).toBe(true)
  })
})
