import { createAppStore, resetClientState } from 'minerva-ui-lib/store'
import { beforeEach, describe, expect, it } from 'vitest'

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
