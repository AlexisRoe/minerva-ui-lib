import { CircleAlert } from 'lucide-react'
import type { ReactElement } from 'react'

/* Internal to /security. The backend judges, so this never says more than a fact (ADR 0026). */

/**
 * States a fact about the address above it, never a verdict.
 * @renders `<span>`
 */
export function Note({
  slot,
  children,
}: {
  /** The `data-slot` of the note, named after the component it belongs to. */
  slot: string
  /** The fact, as a translated sentence. */
  children: string
}): ReactElement {
  return (
    <span data-slot={slot} className="flex items-start gap-1.5 font-body text-caption font-normal tracking-normal text-foreground normal-case">
      <CircleAlert aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </span>
  )
}
