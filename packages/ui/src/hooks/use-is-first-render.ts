/* Adapted from useIsFirstRender in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect, useState, useSyncExternalStore } from 'react'

/** Remembers, outside React's state, whether a component has been on the page yet. */
function createFlag(): { read: () => boolean; lower: () => void } {
  let first = true
  return {
    read: () => first,
    lower: () => {
      first = false
    },
  }
}

/* Nobody is told when the flag changes: that would render the component once more, only for this. */
const subscribe = (): (() => void) => () => undefined

/**
 * Tells the first render of a component from the later ones.
 * @returns `true` in the first render, `false` in every later one.
 */
export function useIsFirstRender(): boolean {
  const [flag] = useState(createFlag)
  const first = useSyncExternalStore(subscribe, flag.read, flag.read)
  useEffect(() => flag.lower(), [flag])
  return first
}
