/* Adapted from useLockBodyScroll in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useLayoutEffect } from 'react'

/* Shared by all components that hold the page, so that it scrolls again only when the last one is gone. */
let holding = 0
let before = ''

/** Keeps the page behind something from scrolling, for as long as the component is there. */
export function useLockBodyScroll(): void {
  useLayoutEffect(() => {
    const { style } = document.body
    if (holding === 0) {
      before = style.overflow
      style.overflow = 'hidden'
    }
    holding += 1
    return () => {
      holding -= 1
      if (holding === 0) style.overflow = before
    }
  }, [])
}
