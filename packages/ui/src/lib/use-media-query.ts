import { useCallback, useSyncExternalStore } from 'react'

/**
 * Whether the window matches a media query, such as `(min-width: 48rem)`. Only for parts that behave
 * differently, such as a drawer instead of a column; looks belong in CSS.
 * @param query - the media query
 * @param initial - the answer on a server, which has no window
 */
export function useMediaQuery(query: string, initial = true): boolean {
  const subscribe = useCallback(
    (changed: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => initial,
  )
}
