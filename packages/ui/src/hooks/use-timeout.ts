/* Adapted from useTimeout in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect, useRef } from 'react'

/**
 * Does something once, after a while, unless the component is gone by then.
 * @param callback - what happens. It may be a new function on every render
 * @param delay - how long to wait in milliseconds, or `null` to call it off. A new number starts the wait again
 */
export function useTimeout(callback: () => void, delay: number | null): void {
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  }, [callback])

  useEffect(() => {
    if (delay === null) return
    const timer = setTimeout(() => latest.current(), delay)
    return () => clearTimeout(timer)
  }, [delay])
}
