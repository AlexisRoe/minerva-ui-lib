/* Adapted from useMeasure in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useRef, useState } from 'react'

/** The size of an element, with its padding and border. */
export interface Measurement {
  /** In pixels. `null` before the first measurement. */
  width: number | null
  /** In pixels. `null` before the first measurement. */
  height: number | null
}

/**
 * Follows the size of an element, for drawings and other things CSS cannot size.
 * @returns a ref for the element, and its size.
 */
export function useMeasure<T extends Element>(): [ref: (element: T | null) => void, size: Measurement] {
  const [size, setSize] = useState<Measurement>({ width: null, height: null })
  const observer = useRef<ResizeObserver | null>(null)

  const ref = useCallback((element: T | null) => {
    observer.current?.disconnect()
    observer.current = null
    if (!element) return
    observer.current = new ResizeObserver((entries) => {
      const box = entries.at(-1)?.borderBoxSize[0]
      if (box) setSize({ width: box.inlineSize, height: box.blockSize })
    })
    observer.current.observe(element)
  }, [])

  return [ref, size]
}
