/* Adapted from useOrientation in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useLayoutEffect, useState } from 'react'

/** How the screen is turned. */
export interface Orientation {
  /** Degrees from the way the device is usually held. */
  angle: number
  /** Such as `portrait-primary` or `landscape-primary`. `unknown` in an old browser. */
  type: OrientationType | 'unknown'
}

/**
 * Follows how the screen of a phone or tablet is turned.
 * @returns the angle and the kind of orientation.
 */
export function useOrientation(): Orientation {
  const [orientation, setOrientation] = useState<Orientation>({ angle: 0, type: 'landscape-primary' })

  useLayoutEffect(() => {
    const screenOrientation: ScreenOrientation | undefined = window.screen.orientation
    const read = (): void => {
      const { angle, type } = window.screen.orientation
      setOrientation({ angle, type })
    }
    // Safari before 16.4.
    const readOld = (): void => setOrientation({ angle: (window as { orientation?: number }).orientation ?? 0, type: 'unknown' })

    if (screenOrientation) {
      read()
      screenOrientation.addEventListener('change', read)
      return () => screenOrientation.removeEventListener('change', read)
    }
    readOld()
    window.addEventListener('orientationchange', readOld)
    return () => window.removeEventListener('orientationchange', readOld)
  }, [])

  return orientation
}
