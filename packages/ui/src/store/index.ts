import { create, type StateCreator, type StoreApi, type UseBoundStore } from 'zustand'
import { devtools, type PersistOptions, type PersistStorage, persist } from 'zustand/middleware'
import { onClientReset, runClientResets } from '../lib/client-state.ts'

/** What a store keeps in the browser after the tab is closed. */
export interface AppStorePersistence<T> {
  /**
   * The keys to keep in the browser, by name. Everything else stays in memory. Never list tokens,
   * email content, or anything about a named employee.
   */
  keys: readonly (keyof T & string)[]
  /** Raise it when the meaning of a key changes. What an older version stored is then deleted. */
  version?: number | undefined
  /**
   * Checks what the browser had stored, because anyone at the computer can change it, and so can an
   * older release of the app. Return the values to keep, or `undefined` to start fresh. Only the
   * listed `keys` are used. If it throws, the store starts fresh too. Left out, stored values are
   * used unchecked.
   */
  validate?: ((stored: unknown) => Partial<T> | undefined) | undefined
}

/** What a store does beyond holding state in memory. */
export interface AppStoreOptions<T> {
  /** Off unless you list the keys. */
  persist?: AppStorePersistence<T> | undefined
}

/** A store, used as a hook: `useFilters((state) => state.query)`. */
export type AppStore<T> = UseBoundStore<StoreApi<T>>

function pick<T extends object>(state: T, keys: readonly (keyof T & string)[]): Partial<T> {
  const picked: Partial<T> = {}
  for (const key of keys) if (Object.hasOwn(state, key) && state[key] !== undefined) picked[key] = state[key]
  return picked
}

/**
 * The browser's storage, for one version of a store. Storage can be full, blocked, or hold anything:
 * the store then works in memory. Zustand's own storage lets those errors reach the click that
 * changed the state.
 */
function browserStorage<T>(version: number): PersistStorage<Partial<T>> {
  // Blocked storage already throws when it is touched.
  const attempt = <R>(use: (storage: Storage) => R): R | undefined => {
    try {
      return use(window.localStorage)
    } catch {
      return undefined
    }
  }
  const removeItem = (name: string): void => {
    attempt((storage) => storage.removeItem(name))
  }
  return {
    getItem(name) {
      const item: unknown = attempt((storage) => JSON.parse(storage.getItem(name) ?? 'null'))
      if (typeof item !== 'object' || item === null || !('state' in item) || typeof item.state !== 'object' || item.state === null) return null
      if (!('version' in item) || item.version !== version) {
        // Nobody reads it again, so it does not stay behind on a shared computer.
        removeItem(name)
        return null
      }
      return { state: item.state as Partial<T>, version }
    },
    setItem(name, value) {
      // Outside `attempt`: a value that cannot be written as JSON is a mistake in the app.
      const text = JSON.stringify(value)
      attempt((storage) => storage.setItem(name, text))
    },
    removeItem,
  }
}

/**
 * A Zustand store for client state that several distant components need. Data from the server
 * belongs in React Query, view state people can share in the URL, the rest in `useState`.
 *
 * `resetClientState` returns it to its first state. The name shows in Redux DevTools, in
 * development only, and is the storage key when `persist` is on, so give each store its own.
 * With `persist`, a change always applies, also when the browser's storage is full or blocked. It is
 * then gone after a reload.
 * @param name - a name no other store has
 * @param initializer - the first state and its actions, as in Zustand's `create`
 * @param options - what to keep in the browser
 */
export function createAppStore<T extends object>(name: string, initializer: StateCreator<T>, options: AppStoreOptions<T> = {}): AppStore<T> {
  const { persist: persistence } = options
  let creator = initializer
  let clearStorage: (() => void) | undefined

  if (persistence && persistence.keys.length > 0) {
    const { keys, version = 0, validate } = persistence
    const accepted = (stored: unknown): Partial<T> => {
      if (stored === undefined) return {}
      try {
        return pick((validate ? validate(stored) : stored) as T, keys)
      } catch {
        // `undefined` from `validate`, or an error in it: nothing stored can be trusted.
        return {}
      }
    }
    const persistOptions: PersistOptions<T, Partial<T>> = {
      name,
      version,
      storage: browserStorage<T>(version),
      partialize: (state) => pick(state, keys),
      // Only the listed keys come back, whatever the storage holds.
      merge: (stored, current) => ({ ...current, ...accepted(stored) }),
    }
    const persisted = persist(initializer, persistOptions)
    creator = (set, get, api) => {
      const state = (persisted as unknown as StateCreator<T>)(set, get, api)
      clearStorage = () => (api as unknown as { persist?: { clearStorage: () => void } }).persist?.clearStorage()
      return state
    }
  }
  if (process.env.NODE_ENV !== 'production') creator = devtools(creator, { name }) as unknown as StateCreator<T>

  const store = create<T>()(creator)
  onClientReset(() => {
    store.setState(store.getInitialState(), true)
    // Last, because setting the state writes to the storage again.
    clearStorage?.()
  })
  return store
}

/**
 * Clears the React Query cache of every `createQueryClient` and returns every `createAppStore` to
 * its first state, its stored keys included. Call it at sign-out, so that the next person at a
 * shared computer sees nothing of the last one. `useState` inside mounted components is out of its
 * reach: leave the signed-in pages as well.
 */
export function resetClientState(): void {
  runClientResets()
}
