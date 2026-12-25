/* Adapted from useWindowScroll in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useLayoutEffect, useState } from 'react'

/** How far the page is scrolled. */
export interface WindowScrollPosition {
  /** Pixels from the left. `null` before the first measurement. */
  x: number | null
  /** Pixels from the top. `null` before the first measurement. */
  y: number | null
}

/** Scrolls the page, to `x` and `y` or with the options of `window.scrollTo`. */
export type ScrollToFn = (xOrOptions: number | ScrollToOptions, y?: number) => void

/**
 * Follows how far the page is scrolled, for example to offer a way back to the top.
 * @returns the position, and a function that scrolls the page.
 */
export function useWindowScroll(): [position: WindowScrollPosition, scrollTo: ScrollToFn] {
  const [position, setPosition] = useState<WindowScrollPosition>({ x: null, y: null })

  const scrollTo = useCallback<ScrollToFn>((xOrOptions, y) => {
    if (typeof xOrOptions === 'object') window.scrollTo(xOrOptions)
    else if (typeof y === 'number') window.scrollTo(xOrOptions, y)
    else throw new Error('scrollTo needs x and y, or an object with options.')
  }, [])

  useLayoutEffect(() => {
    const read = (): void => setPosition({ x: window.scrollX, y: window.scrollY })
    read()
    window.addEventListener('scroll', read)
    return () => window.removeEventListener('scroll', read)
  }, [])

  return [position, scrollTo]
}
