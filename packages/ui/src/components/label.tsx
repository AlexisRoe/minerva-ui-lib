import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Label (shadcn 4.24.1). Changes from shadcn:
 * - Label type: Inter 14px at 300, like FieldLabel.
 * - It never dims beside a disabled control, so the name stays readable (spec 5.3, "Disabled").
 * - Text can be selected, as everywhere else on the page.
 */

/** Every prop of `<label>`, and this one. */
export type LabelProps = ComponentProps<'label'> & {
  /** The id of the control it names. Leave it out when the control is inside the label. */
  htmlFor?: string | undefined
}

/**
 * The visible name of one control that stands outside a `Field`, such as an input in a toolbar.
 * @renders `<label>`
 */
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
