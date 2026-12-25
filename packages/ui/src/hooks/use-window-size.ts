/* Adapted from useWindowSize in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useLayoutEffect, useState } from 'react'

/** The size of the window's content. */
export interface WindowSize {
  /** In pixels. `null` before the first measurement. */
  width: number | null
  /** In pixels. `null` before the first measurement. */
  height: number | null
}

/**
 * Follows the size of the window.
 * @returns its width and height.
 */
export function useWindowSize(): WindowSize {
  const [size, setSize] = useState<WindowSize>({ width: null, height: null })

  useLayoutEffect(() => {
    const read = (): void => setSize({ width: window.innerWidth, height: window.innerHeight })
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])

  return size
}
