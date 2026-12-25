/* Adapted from useIntersectionObserver in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useRef, useState } from 'react'

/**
 * Tells you when an element comes into view, for example to load more at the end of a list.
 * @param options - the options of the browser's `IntersectionObserver`. `threshold` is how much of the element must be in view, from 0 to 1. Here it is 1 if you leave it out, which an element taller than the window never reaches
 * @returns a ref for the element, and what the browser saw last: `entry?.isIntersecting` says whether it is in view. The entry is `null` before the first look.
 */
export function useIntersectionObserver<T extends Element>(
  options: IntersectionObserverInit = {},
): [ref: (element: T | null) => void, entry: IntersectionObserverEntry | null] {
  const { threshold = 1, root = null, rootMargin = '0px' } = options
  // As text, because a list written in place is new on every render and would start the observer again and again.
  const thresholds = [threshold].flat().join()
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null)
  const observer = useRef<IntersectionObserver | null>(null)

  const ref = useCallback(
    (element: T | null) => {
      observer.current?.disconnect()
      observer.current = null
      if (!element) return
      observer.current = new IntersectionObserver((entries) => setEntry(entries.at(-1) ?? null), {
        threshold: thresholds.split(',').map(Number),
        root,
        rootMargin,
      })
      observer.current.observe(element)
    },
    [thresholds, root, rootMargin],
  )

  return [ref, entry]
}
