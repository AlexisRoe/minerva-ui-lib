import { type DefaultOptions, MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { onClientReset } from '../lib/client-state.ts'

export { QueryProvider, type QueryProviderProps } from './provider.tsx'

/** Where an error came from. The keys may hold ids, so treat them as you treat the data. */
export interface QueryErrorSource {
  /** What failed: reading data, or changing it. */
  kind: 'query' | 'mutation'
  /** The key of the query or mutation, if it has one. */
  key: readonly unknown[] | undefined
}

/** What an app may change about its query client. */
export interface CreateQueryClientOptions {
  /**
   * Receives every error of a query, after its retries, and of a mutation. Send it to the app's
   * error log, and show people a plain sentence instead. The default logs it in development.
   */
  onError?: ((error: unknown, source: QueryErrorSource) => void) | undefined
  /** React Query's own defaults, merged over the library's. */
  defaultOptions?: DefaultOptions | undefined
}

const STALE_TIME = 30_000
const MAX_RETRIES = 2

function statusOf(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  if ('status' in error && typeof error.status === 'number') return error.status
  return 'response' in error ? statusOf(error.response) : undefined
}

/**
 * Whether trying again can help: the server failed (5xx), or it was never reached. `fetch` throws
 * a TypeError without a network, and a TimeoutError when `AbortSignal.timeout` ends it.
 */
function canRetry(error: unknown): boolean {
  const status = statusOf(error)
  if (status !== undefined && status !== 0) return status >= 500 && status <= 599
  return error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError')
}

function logInDevelopment(error: unknown, source: QueryErrorSource): void {
  if (process.env.NODE_ENV !== 'production') console.error(`A ${source.kind} failed. Pass onError to createQueryClient to handle this.`, error)
}

/**
 * A new React Query client with Minerva's defaults: data is fresh for 30 seconds,
 * a query retries twice on network errors and 5xx and never on 4xx, a mutation never retries.
 * Nothing goes to browser storage. `resetClientState` clears it.
 *
 * Throw errors with a numeric `status`, so that a 4xx is not retried.
 * @param options - where errors go, and other defaults
 */
export function createQueryClient(options: CreateQueryClientOptions = {}): QueryClient {
  const { onError = logInDevelopment, defaultOptions } = options
  const client = new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => onError(error, { kind: 'query', key: query.queryKey }) }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) => onError(error, { kind: 'mutation', key: mutation.options.mutationKey }),
    }),
    defaultOptions: {
      ...defaultOptions,
      queries: { staleTime: STALE_TIME, retry: (failures, error) => failures < MAX_RETRIES && canRetry(error), ...defaultOptions?.queries },
      mutations: { retry: false, ...defaultOptions?.mutations },
    },
  })
  // Clearing also cancels requests on their way, so a late answer cannot fill the cache again.
  onClientReset(() => client.clear())
  return client
}
