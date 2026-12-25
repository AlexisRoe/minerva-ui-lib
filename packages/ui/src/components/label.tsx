import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { fieldNameClass } from '../lib/label.ts'

/*
 * Adapted from shadcn's base-nova Label (shadcn 4.24.1). Changes from shadcn:
 * - Bold capitals, like FieldLabel. Beside a checkbox, radio button or switch it is plain text.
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
    <label data-slot="label" htmlFor={htmlFor} className={cn(fieldNameClass, 'flex w-fit items-center gap-2 text-foreground', className)} {...props}>
      {children}
    </label>
  )
}
