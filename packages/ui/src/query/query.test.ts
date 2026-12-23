import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from './index.ts'

const httpError = (status: number): Error => Object.assign(new Error(`HTTP ${status}`), { status })

afterEach(() => {
  vi.useRealTimers()
})

/** How often a query with this error runs, retries included. */
async function attempts(error: unknown): Promise<number> {
  vi.useFakeTimers()
  const client = createQueryClient({ onError: () => undefined })
  const queryFn = vi.fn(() => Promise.reject(error))
  const done = client.fetchQuery({ queryKey: ['x'], queryFn, retry: client.getDefaultOptions().queries?.retry ?? false }).catch(() => undefined)
  await vi.runAllTimersAsync()
  await done
  return queryFn.mock.calls.length
}

describe('createQueryClient', () => {
  it.each([
    ['a network error', new TypeError('Failed to fetch')],
    ['a timeout', new DOMException('Timed out', 'TimeoutError')],
    ['a 500', httpError(500)],
    ['a 503 on error.response', { response: { status: 503 } }],
  ])('retries twice on %s', async (_name, error) => {
    expect(await attempts(error)).toBe(3)
  })

  it.each([
    ['a 400', httpError(400)],
    ['a 401', httpError(401)],
    ['a 404', httpError(404)],
    ['a 429', httpError(429)],
    ['a 4xx that is a TypeError', Object.assign(new TypeError('Bad'), { status: 422 })],
    ['an error without a status', new Error('Bad JSON')],
    ['a thrown string', 'no'],
  ])('never retries on %s', async (_name, error) => {
    expect(await attempts(error)).toBe(1)
  })

  it('never retries a mutation, and reports its error with its key', async () => {
    const onError = vi.fn()
    const client = createQueryClient({ onError })
    const mutationFn = vi.fn(() => Promise.reject(httpError(503)))
    const mutation = client.getMutationCache().build(client, { mutationKey: ['release'], mutationFn })
    await expect(mutation.execute(undefined)).rejects.toThrow('HTTP 503')
    expect(mutationFn).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ status: 503 }), { kind: 'mutation', key: ['release'] })
  })

  it('reports a query error once, after the retries', async () => {
    const onError = vi.fn()
    const client = createQueryClient({ onError })
    await client.prefetchQuery({ queryKey: ['reports'], queryFn: () => Promise.reject(httpError(404)) })
    expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ status: 404 }), { kind: 'query', key: ['reports'] })
  })

  it('logs errors in development when the app gives no callback', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await createQueryClient().prefetchQuery({ queryKey: ['x'], queryFn: () => Promise.reject(httpError(404)) })
    expect(log).toHaveBeenCalledOnce()
    log.mockRestore()
  })

  it('keeps data fresh for 30 seconds, and lets the app change a default without losing the others', () => {
    expect(createQueryClient().getDefaultOptions().queries?.staleTime).toBe(30_000)
    const changed = createQueryClient({ defaultOptions: { queries: { staleTime: 5 } } }).getDefaultOptions()
    expect(changed.queries?.staleTime).toBe(5)
    expect(changed.queries?.retry).toBeTypeOf('function')
    expect(changed.mutations?.retry).toBe(false)
  })

  it('returns a new client every time', () => {
    expect(createQueryClient()).not.toBe(createQueryClient())
  })
})
