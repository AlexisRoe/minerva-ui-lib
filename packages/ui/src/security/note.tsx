import { CircleAlert } from 'lucide-react'
import type { ReactElement } from 'react'

/** Internal to /security. A fact about the address above it, never a verdict (ADR 0026). */
export function Note({ slot, children }: { slot: string; children: string }): ReactElement {
  return (
    <span data-slot={slot} className="flex items-start gap-1.5 font-body text-caption text-foreground">
      <CircleAlert aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </span>
  )
}
