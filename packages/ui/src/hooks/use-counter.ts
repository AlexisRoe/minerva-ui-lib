/* Adapted from useCounter in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useState } from 'react'

/** The limits of a counter. */
export interface CounterOptions {
  /** The lowest number allowed. */
  min?: number | undefined
  /** The highest number allowed. */
  max?: number | undefined
}

/** What you can do with a counter. */
export interface CounterActions {
  /** Adds 1. Does nothing at `max`. */
  increment: () => void
  /** Takes 1 away. Does nothing at `min`. */
  decrement: () => void
  /** Sets a number. Does nothing if it is outside the limits. */
  set: (count: number) => void
  /** Goes back to the first number. */
  reset: () => void
}

/**
 * Counts up and down between two limits.
 * @param initial - the first number. Outside the limits it throws
 * @param options - the limits. Without them there are none
 * @returns the number, and what you can do with it.
 */
export function useCounter(initial = 0, options: CounterOptions = {}): [count: number, actions: CounterActions] {
  const { min = Number.NEGATIVE_INFINITY, max = Number.POSITIVE_INFINITY } = options
  if (initial < min) throw new Error(`The counter starts at ${initial}, which is less than its min of ${min}.`)
  if (initial > max) throw new Error(`The counter starts at ${initial}, which is more than its max of ${max}.`)

  const [count, setCount] = useState(initial)
  const increment = useCallback(() => setCount((now) => (now + 1 > max ? now : now + 1)), [max])
  const decrement = useCallback(() => setCount((now) => (now - 1 < min ? now : now - 1)), [min])
  const set = useCallback((next: number) => setCount((now) => (next < min || next > max ? now : next)), [min, max])
  const reset = useCallback(() => setCount(initial), [initial])

  return [count, { increment, decrement, set, reset }]
}
