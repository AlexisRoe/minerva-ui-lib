/* Small helpers for the examples. None of this is in the library: README.md says what could be. */
import type { LucideIcon } from 'lucide-react'
import { createToastManager, Toaster, useToastManager } from 'minerva-ui-lib/components/toast'
import { type ReactElement, type ReactNode, useState, useSyncExternalStore } from 'react'

/** An icon that /icons does not have yet, drawn like the ones it has. */
export function Line({ icon: Icon, size = 16, className }: { icon: LucideIcon; size?: 16 | 20; className?: string }): ReactElement {
  return (
    <Icon
      aria-hidden="true"
      focusable="false"
      size={size}
      strokeWidth={1.5}
      absoluteStrokeWidth
      className={`shrink-0 ${size === 20 ? 'size-5' : 'size-4'} ${className ?? ''}`}
    />
  )
}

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
