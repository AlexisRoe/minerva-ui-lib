/* Adapted from useVisibilityChange in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useSyncExternalStore } from 'react'

function subscribe(changed: () => void): () => void {
  document.addEventListener('visibilitychange', changed)
  return () => document.removeEventListener('visibilitychange', changed)
}

/**
 * Tells you whether the page can be seen, to stop work in a tab nobody looks at.
 * @returns `false` when the tab is in the background or the window is minimised.
 */
export function useVisibilityChange(): boolean {
  return useSyncExternalStore(subscribe, () => document.visibilityState) === 'visible'
}
