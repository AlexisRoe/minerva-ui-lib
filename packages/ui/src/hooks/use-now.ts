import { useState } from 'react'
import { useInterval } from './use-interval.ts'

/**
 * Gives you the time, and renders again when it has moved on, for words such as "5 minutes ago".
 * @param interval - how often to look at the clock in milliseconds, or `null` to stop
 * @returns the time as in `Date.now()`, from the last look.
 */
export function useNow(interval: number | null): number {
  const [now, setNow] = useState(Date.now)
  useInterval(() => setNow(Date.now()), interval)
  return now
}
