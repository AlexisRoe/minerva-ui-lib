import { describe, expect, it, vi } from 'vitest'
import { onClientReset } from '../lib/client-state.ts'
import { createQueryClient } from '../query/index.ts'
import { createAppStore, resetClientState } from './index.ts'

interface Filters {
  sender: string
  setSender: (sender: string) => void
}

const createFilters = () => createAppStore<Filters>('filters', (set) => ({ sender: '', setSender: (sender) => set({ sender }) }))

describe('createAppStore', () => {
  it('holds state, and returns a new store every time', () => {
    const a = createFilters()
    const b = createFilters()
    a.getState().setSender('payroll@example.com')
    expect(a.getState().sender).toBe('payroll@example.com')
    expect(b.getState().sender).toBe('')
  })
})

/** The Phase 5 gate (spec section 14, ADR 0009). Stored keys are covered in tests/browser. */
describe('resetClientState', () => {
  it('returns every store to its first state, actions included', () => {
    const a = createFilters()
    const b = createAppStore('panel', () => ({ open: false }))
    a.getState().setSender('payroll@example.com')
    b.setState({ open: true })
    resetClientState()
    expect(a.getState().sender).toBe('')
    expect(b.getState()).toEqual({ open: false })
    a.getState().setSender('again@example.com')
    expect(a.getState().sender).toBe('again@example.com')
  })

  it('removes keys a store gained later', () => {
    const store = createAppStore<{ a: number; b?: string }>('late', () => ({ a: 1 }))
    store.setState({ b: 'subject line' })
    resetClientState()
    expect(store.getState()).toEqual({ a: 1 })
  })

  it('clears the queries and mutations of every client', () => {
    const clients = [createQueryClient(), createQueryClient()]
    for (const client of clients) {
      client.setQueryData(['reports'], ['Your invoice'])
      client.getMutationCache().build(client, { mutationKey: ['release'] })
    }
    resetClientState()
    for (const client of clients) {
      expect(client.getQueryCache().getAll()).toEqual([])
      expect(client.getMutationCache().getAll()).toEqual([])
    }
  })

  it('drops the answer of a request that was still on its way', async () => {
    const client = createQueryClient({ onError: () => undefined })
    const { promise, resolve } = Promise.withResolvers<string>()
    const fetching = client.prefetchQuery({ queryKey: ['reports'], queryFn: () => promise })
    resetClientState()
    resolve('Your invoice')
    await fetching
    expect(client.getQueryCache().getAll()).toEqual([])
  })

  it('clears the rest when one part fails, and reports the failure', () => {
    const broken = vi.fn(() => {
      throw new Error('broken')
    })
    onClientReset(broken)
    const store = createAppStore('after', () => ({ open: false }))
    store.setState({ open: true })
    expect(() => resetClientState()).toThrow(AggregateError)
    expect(store.getState().open).toBe(false)
    broken.mockImplementation(() => undefined as never)
  })
})
