/* Adapted from usePrevious in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useState } from 'react'

/**
 * Remembers what a value was before it changed, for example to show whether a number went up.
 * @param value - the value to watch
 * @returns the value before the last change, or `null` if it has not changed yet.
 */
export function usePrevious<T>(value: T): T | null {
  // In one object, so that a value that is a function is kept and not called.
  const [{ current, previous }, setSeen] = useState<{ current: T; previous: T | null }>({ current: value, previous: null })
  // Not `!==`: NaN differs from itself, and this would never end.
  if (!Object.is(value, current)) setSeen({ current: value, previous: current })
  return previous
}
