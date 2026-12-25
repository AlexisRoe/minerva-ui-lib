/* Adapted from useHistoryState in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useReducer } from 'react'

interface Timeline<T> {
  first: T
  past: readonly T[]
  present: T
  future: readonly T[]
}

type Action<T> = { type: 'undo' } | { type: 'redo' } | { type: 'clear' } | { type: 'set'; next: T }

/* Undo and redo check here, not in the hook, whether there is a step. Two calls in one event would otherwise go too far. */
function reduce<T>(state: Timeline<T>, action: Action<T>): Timeline<T> {
  const { first, past, present, future } = state
  switch (action.type) {
    case 'undo':
      return past.length === 0 ? state : { first, past: past.slice(0, -1), present: past.at(-1) as T, future: [present, ...future] }
    case 'redo':
      return future.length === 0 ? state : { first, past: [...past, present], present: future[0] as T, future: future.slice(1) }
    case 'clear':
      return { first, past: [], present: first, future: [] }
    case 'set':
      return Object.is(action.next, present) ? state : { first, past: [...past, present], present: action.next, future: [] }
  }
}

/** A value that remembers its steps. */
export interface HistoryState<T> {
  /** The value now. */
  state: T
  /** Sets a new value, as a new step. The steps that were undone are gone then. */
  set: (next: T) => void
  /** Goes one step back. Does nothing if there is none. */
  undo: () => void
  /** Goes one step forward again. Does nothing if there is none. */
  redo: () => void
  /** Goes back to the first value and forgets every step. */
  clear: () => void
  /** Whether there is a step back. */
  canUndo: boolean
  /** Whether there is a step forward. */
  canRedo: boolean
}

/**
 * Keeps a value with undo and redo, for as long as the component is there.
 * @param initial - the first value
 * @returns the value, and what you can do with it.
 */
export function useHistoryState<T>(initial: T): HistoryState<T> {
  const [{ past, present, future }, dispatch] = useReducer(reduce<T>, { first: initial, past: [], present: initial, future: [] })
  const set = useCallback((next: T) => dispatch({ type: 'set', next }), [])
  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])
  return { state: present, set, undo, redo, clear, canUndo: past.length > 0, canRedo: future.length > 0 }
}
