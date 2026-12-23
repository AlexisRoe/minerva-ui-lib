/* Small helpers for the examples. */
import { createToastManager, Toaster, useToastManager } from 'minerva-ui-lib/components/toast'
import { type ReactElement, type ReactNode, useState, useSyncExternalStore } from 'react'

/** Whether the window matches, such as `(min-width: 64rem)`. For parts that differ in behaviour, not only in looks. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
    () => true,
  )
}

export function Toasts({ children }: { children: ReactNode }): ReactElement {
  const [manager] = useState(() => createToastManager())
  return <Toaster toastManager={manager}>{children}</Toaster>
}

export { useToastManager }
