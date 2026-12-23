import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Checkbox (shadcn 4.24.1). Changes from shadcn:
 * - The checked fill is `foreground`, not `primary`. On Paper both are Ink. On Midnight `primary`
 *   is violet, which marks the suggested next step only (DESIGN.md; OPEN-QUESTIONS P4-1).
 * - The mixed state has its own icon, a dash.
 * The ::after box enlarges the target: 40 by 32px, and 44px on a coarse pointer (spec 6.1, rule 5).
 */
const checkboxClasses = [
  'group/checkbox relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-input bg-card',
  'transition-colors duration-120',
  'after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:-inset-3.5',
  'data-checked:border-foreground data-checked:bg-foreground data-checked:text-background',
  'data-indeterminate:border-foreground data-indeterminate:bg-foreground data-indeterminate:text-background',
  'data-disabled:cursor-default data-disabled:opacity-50',
].join(' ')

export type CheckboxProps = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, 'children'>

/** A yes-or-no choice that takes effect when the form is saved. Put it inside a FieldLabel or Label. */
export function Checkbox({ className, ...props }: CheckboxProps): ReactElement {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={withClassName(checkboxClasses, className)} {...props}>
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-content-center">
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-3.5 group-data-indeterminate/checkbox:hidden" />
        <Minus aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="hidden size-3.5 group-data-indeterminate/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
