import { useSyncExternalStore } from 'react'

function subscribe(changed: () => void): () => void {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}

const read = (): string => window.location.hash

/**
 * Follows the part of the address after `#`, as a very small router for a tool without one.
 * @param parse - turns the hash, such as `#/lessons/3`, into a route of your own. Anybody can write a link with any hash, so compare it with the routes you know
 * @returns the hash without its `#`, such as `/lessons/3`, or what `parse` made of it.
 */
export function useHashRoute(): string
export function useHashRoute<T>(parse: (hash: string) => T): T
export function useHashRoute<T>(parse?: (hash: string) => T): string | T {
  const hash = useSyncExternalStore(subscribe, read, () => '')
  return parse ? parse(hash) : hash.replace(/^#/, '')
}

/** How to change the route. */
export interface NavigateOptions {
  /**
   * Shows the new page from its top.
   * @default true
   */
  scrollToTop?: boolean | undefined
}

/** Scrolls the window, every `<main>` and everything around it to the top. */
export function scrollToTop(): void {
  window.scrollTo(0, 0)
  for (const main of document.querySelectorAll('main')) {
    for (let element: Element | null = main; element; element = element.parentElement) {
      if (element.scrollTop > 0) element.scrollTop = 0
    }
  }
}

/**
 * Goes to a route of `useHashRoute`.
 * @param route - such as `/lessons/3`, with or without `#`
 * @param options - whether to scroll to the top
 */
export function navigate(route: string, options: NavigateOptions = {}): void {
  const hash = route.startsWith('#') ? route : `#${route}`
  if (window.location.hash !== hash) window.location.hash = hash
  if (options.scrollToTop ?? true) scrollToTop()
}
