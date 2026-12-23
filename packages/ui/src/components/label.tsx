import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Label (shadcn 4.24.1). Changes from shadcn:
 * - Label type from DESIGN.md: Inter 14px at 300, like FieldLabel.
 * - It never dims beside a disabled control, so the name stays readable (spec 5.3, "Disabled").
 * - Text can be selected, as everywhere else on the page.
 */

export type LabelProps = ComponentProps<'label'>

/** Names a control outside a Field. Set `htmlFor` to the control's id, or wrap the control. */
export function Label({ className, htmlFor, children, ...props }: LabelProps): ReactElement {
  return (
    <label
      data-slot="label"
      htmlFor={htmlFor}
      className={cn('flex w-fit items-center gap-2 font-body text-label font-light text-foreground', className)}
      {...props}
    >
      {children}
    </label>
  )
}
