import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova RadioGroup (shadcn 4.24.1). As in Checkbox, the selected fill is
 * `foreground`, not `primary`: on Midnight `primary` is violet, which marks the suggested next step
 * only (DESIGN.md; OPEN-QUESTIONS P4-1). The ::after box enlarges the target: 40 by 32px, and 44px
 * on a coarse pointer (spec 6.1, rule 5).
 */
const itemClasses = [
  'relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-card',
  'transition-colors duration-120',
  'after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:-inset-3.5',
  'data-checked:border-foreground data-checked:bg-foreground',
  'data-disabled:cursor-default data-disabled:opacity-50',
].join(' ')

export type RadioGroupProps<Value = unknown> = RadioGroupPrimitive.Props<Value>

/**
 * A set of options of which exactly one applies. Name it with
 * `aria-labelledby`. When invalid, each option shows the ring; `shadow-none` keeps it off the group.
 */
export function RadioGroup<Value>({ className, ...props }: RadioGroupProps<Value>): ReactElement {
  return <RadioGroupPrimitive data-slot="radio-group" className={withClassName('grid w-full gap-2.5 shadow-none', className)} {...props} />
}

export type RadioGroupItemProps = Omit<ComponentProps<typeof RadioPrimitive.Root>, 'children'>

/** One option. Put it inside a Label with its text. */
export function RadioGroupItem({ className, ...props }: RadioGroupItemProps): ReactElement {
  return (
    <RadioPrimitive.Root data-slot="radio-group-item" className={withClassName(itemClasses, className)} {...props}>
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className="size-2 rounded-full bg-background" />
    </RadioPrimitive.Root>
  )
}
