/* Adapted from useThrottle in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect, useRef, useState } from 'react'

/**
 * Follows a value that changes all the time, but only every so often, such as a position while somebody scrolls.
 * @param value - the value that changes often
 * @param interval - the shortest time between two updates, in milliseconds
 * @returns the value, updated at most once in each `interval`. The last value always arrives.
 */
export function useThrottle<T>(value: T, interval = 500): T {
  const [throttled, setThrottled] = useState(() => value)
  const updated = useRef<number | null>(null)

  useEffect(() => {
    const update = (): void => {
      updated.current = Date.now()
      // As a function, because React would call a value that is a function itself.
      setThrottled(() => value)
    }
    updated.current ??= Date.now()
    // Only the rest of the time. A full interval would start again with each change, and nothing would arrive until they stop.
    const rest = updated.current + interval - Date.now()
    if (rest <= 0) return update()
    const timer = setTimeout(update, rest)
    return () => clearTimeout(timer)
  }, [value, interval])

  return throttled
}
