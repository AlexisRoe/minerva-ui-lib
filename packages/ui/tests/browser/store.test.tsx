import { createAppStore, resetClientState } from 'minerva-ui-lib/store'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface Table {
  density: string
  sender: string
}

const createTable = (version?: number) => createAppStore<Table>('table', () => ({ density: 'normal', sender: '' }), { persist: { keys: ['density'], version } })

const stored = (): string | null => window.localStorage.getItem('table')

beforeEach(() => window.localStorage.clear())

describe('createAppStore in a browser', () => {
  it('writes nothing to browser storage by default', () => {
    const store = createAppStore('memory', () => ({ sender: '' }))
    store.setState({ sender: 'payroll@example.com' })
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.getItem('memory')).toBeNull()
  })

  it('keeps the listed keys and nothing else', () => {
    createTable().setState({ density: 'compact', sender: 'payroll@example.com' })
    expect(JSON.parse(stored() ?? '{}').state).toEqual({ density: 'compact' })
    expect(createTable().getState()).toEqual({ density: 'compact', sender: '' })
  })

  it('takes only the listed keys back from the storage', () => {
    window.localStorage.setItem('table', JSON.stringify({ state: { density: 'compact', sender: 'planted', extra: 1 }, version: 0 }))
    expect(createTable().getState()).toEqual({ density: 'compact', sender: '' })
  })

  it('ignores what an older version stored', () => {
    createTable().setState({ density: 'compact' })
    expect(createTable(1).getState().density).toBe('normal')
  })

  it('resetClientState clears the stored keys too', () => {
    const store = createTable()
    store.setState({ density: 'compact' })
    expect(stored()).not.toBeNull()
    resetClientState()
    expect(stored()).toBeNull()
    expect(store.getState().density).toBe('normal')
    expect(createTable().getState().density).toBe('normal')
  })
})

describe('persist.validate', () => {
  interface Settings {
    density: 'normal' | 'compact'
    rows: number
    sender: string
  }
  const first: Settings = { density: 'normal', rows: 20, sender: '' }
  const validate = vi.fn((stored: unknown): Partial<Settings> | undefined => {
    if (typeof stored !== 'object' || stored === null) return undefined
    const { density, rows } = stored as Record<string, unknown>
    if (density !== 'normal' && density !== 'compact') return undefined
    return typeof rows === 'number' && rows > 0 && rows <= 100 ? { density, rows } : { density }
  })
  const create = (check: (stored: unknown) => Partial<Settings> | undefined = validate) =>
    createAppStore<Settings>('settings', () => first, { persist: { keys: ['density', 'rows'], version: 2, validate: check } })
  const plant = (state: unknown, version: unknown = 2): void => window.localStorage.setItem('settings', JSON.stringify({ state, version }))

  beforeEach(() => validate.mockClear())

  it('brings back what a store kept', () => {
    create().setState({ density: 'compact', rows: 50 })
    expect(create().getState()).toEqual({ density: 'compact', rows: 50, sender: '' })
  })

  it.each([
    ['a wrong value', { density: 'huge', rows: 50 }],
    ['a wrong type', { density: 7 }],
    ['an object as a value', { density: { toString: 'compact' } }],
    ['markup', { density: '<img src=x onerror=alert(1)>' }],
    ['nothing', {}],
    ['a list', ['compact']],
  ])('starts with the first state for %s', (_what, state) => {
    plant(state)
    expect(create().getState()).toEqual(first)
    expect(validate).toHaveBeenCalledWith(state)
  })

  it('keeps the valid part when the function returns only that', () => {
    plant({ density: 'compact', rows: 1e9 })
    expect(create().getState()).toEqual({ density: 'compact', rows: 20, sender: '' })
  })

  it('takes only the listed keys, even if the function returns more', () => {
    plant({ density: 'compact', sender: 'planted', extra: 1 })
    expect(create((stored) => stored as Partial<Settings>).getState()).toEqual({ density: 'compact', rows: 20, sender: '' })
  })

  it('keeps the first value where the function returns undefined for a key', () => {
    plant({ density: 'compact' })
    expect(create(() => ({ density: 'compact', rows: undefined }) as unknown as Partial<Settings>).getState().rows).toBe(20)
  })

  it('starts with the first state when the function throws', () => {
    plant({ density: 'compact' })
    const store = create(() => {
      throw new TypeError('cannot read this')
    })
    expect(store.getState()).toEqual(first)
    store.setState({ density: 'compact' })
    expect(store.getState().density).toBe('compact')
  })

  it.each(['{"state":', 'null', '7', '"text"', '[]', '{}', '{"version":2}', '{"state":null,"version":2}', '{"state":"compact","version":2}', ''])(
    'starts with the first state for the stored text %j, and asks nobody',
    (text) => {
      window.localStorage.setItem('settings', text)
      expect(create().getState()).toEqual(first)
      expect(validate).not.toHaveBeenCalled()
    },
  )

  it.each([1, 3, '2', null])('drops what the version %j stored, without asking the function', (version) => {
    plant({ density: 'compact' }, version)
    expect(create().getState()).toEqual(first)
    expect(validate).not.toHaveBeenCalled()
    expect(window.localStorage.getItem('settings')).toBeNull()
  })
})

describe('when the browser cannot store anything', () => {
  afterEach(() => vi.restoreAllMocks())

  it('still applies a change when the storage is full', () => {
    const store = createTable()
    // As much as fits, halving the piece each time, so that not one more character has room.
    let filled = 0
    for (let size = 2 ** 23; size >= 1; size = Math.floor(size / 2)) {
      try {
        window.localStorage.setItem(`fill-${filled}`, 'x'.repeat(size))
        filled++
      } catch {}
    }
    expect(() => window.localStorage.setItem('table', 'x'.repeat(50))).toThrow()
    expect(() => store.setState({ density: 'compact' })).not.toThrow()
    expect(store.getState().density).toBe('compact')
    expect(stored()).toBeNull()
    expect(() => resetClientState()).not.toThrow()
  })

  it('still applies a change made by an action of the store', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    const store = createAppStore<{ open: boolean; toggle: () => void }>('panel', (set) => ({ open: false, toggle: () => set((s) => ({ open: !s.open })) }), {
      persist: { keys: ['open'] },
    })
    expect(() => store.getState().toggle()).not.toThrow()
    expect(store.getState().open).toBe(true)
  })

  it('works in memory when the browser blocks the storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    const store = createTable()
    expect(() => store.setState({ density: 'compact' })).not.toThrow()
    expect(store.getState().density).toBe('compact')
    expect(() => resetClientState()).not.toThrow()
    expect(store.getState().density).toBe('normal')
  })

  it('works in memory when the storage is blocked later', () => {
    const store = createTable()
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(() => store.setState({ density: 'compact' })).not.toThrow()
    expect(store.getState().density).toBe('compact')
    expect(() => resetClientState()).not.toThrow()
  })
})
