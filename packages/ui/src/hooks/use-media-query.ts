import { useCallback, useSyncExternalStore } from 'react'

/** Missing in a browser that is very old, and in some test environments. */
const canMatch = (): boolean => typeof window.matchMedia === 'function'

/**
 * Whether the window matches a media query, such as `(min-width: 48rem)`. Only for parts that behave
 * differently, such as a drawer instead of a column; looks belong in CSS.
 * @param query - the media query
 * @param initial - the answer where nobody can tell: on a server, which has no window, and in a browser without `matchMedia`
 * @returns whether it matches now. It follows every change.
 */
export function useMediaQuery(query: string, initial = true): boolean {
  const subscribe = useCallback(
    (changed: () => void) => {
      if (!canMatch()) return () => undefined
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => (canMatch() ? window.matchMedia(query).matches : initial),
    () => initial,
  )
}
