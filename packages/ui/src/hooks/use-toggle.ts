/* Adapted from useToggle in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useState } from 'react'

/**
 * Keeps something that is on or off, such as whether a panel is open.
 * @param initial - whether it is on at first
 * @returns whether it is on, and the function that switches it. Without an argument it turns around, with `true` or `false` it sets that.
 */
export function useToggle(initial = false): [on: boolean, toggle: (on?: boolean) => void] {
  const [on, setOn] = useState(initial)
  // Checked, because a handler such as `onClick={toggle}` hands over an event in plain JavaScript.
  const toggle = useCallback((next?: boolean) => setOn((now) => (typeof next === 'boolean' ? next : !now)), [])
  return [on, toggle]
}
