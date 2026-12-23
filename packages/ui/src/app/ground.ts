import { useLayoutEffect } from 'react'

export type Ground = 'paper' | 'night'

/**
 * Sets the ground on `<html>` while the calling view is on the page, and puts the previous one back
 * afterwards. Call it once per view, never for a part of one (spec 5.4).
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
