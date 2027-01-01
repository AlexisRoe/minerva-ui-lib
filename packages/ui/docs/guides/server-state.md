---
type: Guide
title: Data from the server
description: Loading, errors and retries
---

# Data from the server

`createQueryClient` returns a React Query client with Minerva's defaults. Pass it to `QueryProvider`, inside `MinervaProviders`. Both need the package `@tanstack/react-query`. An app without data from a server needs none of this.

```tsx
import { createQueryClient, QueryProvider } from 'minerva-ui-lib/query'

export const queryClient = createQueryClient({
  onError: (error, { kind, key }) => report(error, kind, key),
})

<MinervaProviders i18n={i18n}>
  <QueryProvider client={queryClient}>
    {children}
  </QueryProvider>
</MinervaProviders>
```

| Default | Value |
| --- | --- |
| Data counts as fresh for | 30 seconds |
| Queries retry | twice, on network errors, timeouts and 5xx. Never on 4xx |
| Mutations retry | never, because the first attempt may have worked |
| Browser storage | not used |

`defaultOptions` changes a default for the app, and an option on `useQuery` for one query.

## Errors

`fetch` does not fail on a 4xx or 5xx, so your API function has to. Give the error a numeric `status`, or it cannot be told apart and is not retried:

```ts
if (!response.ok) throw Object.assign(new Error('Request failed'), { status: response.status })
```

Error details go to `onError`, never to the screen. Show what did not work and what to do next, with `Alert`.

## Sign-out

Call `resetClientState()` from `minerva-ui-lib/store`. It empties the cache and drops answers still on their way. See [stores](stores.md).
