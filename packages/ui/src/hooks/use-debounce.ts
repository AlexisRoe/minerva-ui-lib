/* Adapted from useDebounce in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect, useState } from 'react'

/**
 * Follows a value only once it has stopped changing, such as a search that waits until somebody has finished typing.
 * @param value - the value that changes often
 * @param delay - how long it must stay the same, in milliseconds
 * @returns the value from before, until the new one has stayed the same for `delay`.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [settled, setSettled] = useState(() => value)

  useEffect(() => {
    // As a function, because React would call a value that is a function itself.
    const timer = setTimeout(() => setSettled(() => value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return settled
}
