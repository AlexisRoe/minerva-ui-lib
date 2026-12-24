import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova RadioGroup (shadcn 4.24.1). As in Checkbox, the selected fill is
 * `foreground`, not `primary`: on Midnight `primary` is violet, which marks the suggested next step
 * only (DESIGN.md, Colour). The ::after box enlarges the target: 40 by 32px, and 44px
 * on a coarse pointer (spec 6.1, rule 5). When invalid, each option shows the ring; `shadow-none`
 * keeps it off the group.
 */
const itemClasses = [
  'relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-card',
  'transition-colors duration-120',
  'after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:-inset-3.5',
  'data-checked:border-foreground data-checked:bg-foreground',
  'data-disabled:cursor-default data-disabled:opacity-50',
].join(' ')

/** Every prop of `<div>`, and these. */
export type RadioGroupProps<Value = unknown> = RadioGroupPrimitive.Props<Value> & {
  /** The `value` of the selected option, when your app decides. Needs `onValueChange`. */
  value?: Value | undefined
  /** Called with the `value` of the option people select. */
  onValueChange?: RadioGroupPrimitive.Props<Value>['onValueChange']
  /** The `value` of the option selected at first, when the group keeps track itself. Leave it out when the choice matters. */
  defaultValue?: Value | undefined
  /** Names the choice when the form is sent. Inside a `Field`, set it there. */
  name?: string | undefined
  /**
   * The form cannot be sent without a choice.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches off every option. Write the reason beside the group.
   * @default false
   */
  disabled?: boolean | undefined
  /**
   * People can read the choice, but not change it.
   * @default false
   */
  readOnly?: boolean | undefined
}

/**
 * Exactly one choice from a few options that should all be visible. Name it with `aria-labelledby`.
 * @renders `<div role="radiogroup">`
 */
export function RadioGroup<Value>({ className, ...props }: RadioGroupProps<Value>): ReactElement {
  return <RadioGroupPrimitive data-slot="radio-group" className={withClassName('grid w-full gap-2.5 shadow-none', className)} {...props} />
}

/** Every prop of `<span>` except `children`, and these. */
export type RadioGroupItemProps = Omit<ComponentProps<typeof RadioPrimitive.Root>, 'children'> & {
  /** What the group reports when this option is selected. */
  value: unknown
  /**
   * Switches off this one option.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * One option. Put it inside a `FieldLabel` with its text.
 * @renders `<span role="radio">`
 */
export function RadioGroupItem({ className, ...props }: RadioGroupItemProps): ReactElement {
  return (
    <RadioPrimitive.Root data-slot="radio-group-item" className={withClassName(itemClasses, className)} {...props}>
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className="size-2 rounded-full bg-background" />
    </RadioPrimitive.Root>
  )
}
