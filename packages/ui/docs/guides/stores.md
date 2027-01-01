---
type: Guide
title: Stores and sign-out
description: Where does state belong?
---

# Stores and sign-out

## Where does state belong?

| State | Place |
| --- | --- |
| Data from the server | React Query ([server state](server-state.md)) |
| View state people could share: filters, page, tab | The URL |
| Client state that several distant components need | `createAppStore` |
| Everything else | `useState` |

## A store

```tsx
import { createAppStore } from 'minerva-ui-lib/store'

interface Panel {
  open: boolean
  toggle: () => void
}

export const usePanel = createAppStore<Panel>('panel', (set) => ({
  open: false,
  toggle: () => set((state) => ({ open: !state.open })),
}))

const open = usePanel((state) => state.open)
```

It is a Zustand store. Give each one its own name: it appears in Redux DevTools, in development only.

## Keeping something in the browser

Nothing is stored unless you list the keys:

```ts
interface TableSettings {
  density: 'normal' | 'compact'
  search: string
}

export const useTableSettings = createAppStore<TableSettings>('table', () => ({ density: 'normal', search: '' }), { persist: { keys: ['density'] } })
```

- **Never store tokens, email content, or anything about a named employee.** Browser storage outlives the session, and every script on the page can read it.
- Raise `version` when a key changes its meaning. What another version stored is then deleted.
- **Check what comes back.** Anyone at the computer can change it, and an older release may have stored something else. `validate` returns the values to keep, or `undefined` to start fresh:

```ts
interface TableSettings {
  density: 'normal' | 'compact'
  search: string
}

function validSettings(stored: unknown): Partial<TableSettings> | undefined {
  const density = (stored as { density?: unknown }).density
  return density === 'normal' || density === 'compact' ? { density } : undefined
}

export const useTableSettings = createAppStore<TableSettings>('table', () => ({ density: 'normal', search: '' }), {
  persist: { keys: ['density'], version: 1, validate: validSettings },
})
```

If the browser's storage is full or blocked, the change still applies and nothing fails. It is gone after a reload.

## Sign-out

```ts
import { resetClientState } from 'minerva-ui-lib/store'

await signOut()
resetClientState()
await router.navigate('/signed-out')
```

It clears every query client and returns every store to its first state, stored keys included, so the next person at a shared computer sees nothing of the last one.

It does not reach `useState` in components that are still on the page, or other open tabs. Leave the signed-in pages, and let the server end the session for every tab.
