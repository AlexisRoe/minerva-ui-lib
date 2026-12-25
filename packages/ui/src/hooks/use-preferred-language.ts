/* Adapted from usePreferredLanguage in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useSyncExternalStore } from 'react'

function subscribe(changed: () => void): () => void {
  window.addEventListener('languagechange', changed)
  return () => window.removeEventListener('languagechange', changed)
}

/**
 * Follows the language set in the browser.
 * @returns a language tag, such as `en-US` or `de`.
 */
export function usePreferredLanguage(): string {
  return useSyncExternalStore(subscribe, () => navigator.language)
}
