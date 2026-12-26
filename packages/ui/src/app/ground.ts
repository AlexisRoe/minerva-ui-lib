import { useLayoutEffect } from 'react'

/** The two grounds, which are the light and the dark mode. */
export type Ground = 'light' | 'dark'

/**
 * Sets the ground on `<html>` while the calling view is on the page, and puts the previous one back
 * afterwards. Call it once per view, never for a part of one.
 * @param ground - the ground of the view
 */
export function useGround(ground: Ground): void {
  // Before the browser paints, so the view never shows on the wrong ground.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    const previous = dataset.ground
    dataset.ground = ground
    return () => {
      if (previous === undefined) delete dataset.ground
      else dataset.ground = previous
    }
  }, [ground])
}
