/* Adapted from useInterval in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect, useRef } from 'react'

/**
 * Does something again and again while the component is there.
 * @param callback - what happens each time. It may be a new function on every render
 * @param delay - the time between two calls in milliseconds, or `null` to pause
 */
export function useInterval(callback: () => void, delay: number | null): void {
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  }, [callback])

  useEffect(() => {
    if (delay === null) return
    const timer = setInterval(() => latest.current(), delay)
    return () => clearInterval(timer)
  }, [delay])
}
