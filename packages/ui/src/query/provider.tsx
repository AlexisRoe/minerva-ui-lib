import { type QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactElement, ReactNode } from 'react'

/** What `QueryProvider` needs. */
export interface QueryProviderProps {
  /** From `createQueryClient`. Create it once, outside React. */
  client: QueryClient
  /** The app, or the part of it that reads data from the server. */
  children?: ReactNode
}

/**
 * Lets the app read data from the server with React Query's hooks, such as `useQuery`. Put it once
 * inside `MinervaProviders`. An app without server data leaves it out, and React Query with it.
 */
export function QueryProvider({ client, children }: QueryProviderProps): ReactElement {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
