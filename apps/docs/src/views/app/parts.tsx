/* Small helpers for the examples. */
import { createToastManager, Toaster, useToastManager } from 'minerva-ui-lib/components/toast'
import { type ReactElement, type ReactNode, useState } from 'react'

export function Toasts({ children }: { children: ReactNode }): ReactElement {
  const [manager] = useState(() => createToastManager())
  return <Toaster toastManager={manager}>{children}</Toaster>
}

export { useToastManager }
