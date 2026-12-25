/* Adapted from usePageLeave in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect } from 'react'

/**
 * Notices when the mouse leaves the page, for example to remind somebody of a draft.
 * @param onPageLeave - what happens then
 */
export function usePageLeave(onPageLeave: () => void): void {
  useEffect(() => {
    const leave = (event: MouseEvent): void => {
      if (!event.relatedTarget) onPageLeave()
    }
    document.addEventListener('mouseleave', leave)
    return () => document.removeEventListener('mouseleave', leave)
  }, [onPageLeave])
}
