import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group'
import { type ComponentProps, type Context, createContext, type ReactElement, use } from 'react'
import { withClassName } from '../lib/cn.ts'
import { type ToggleVariant, toggleVariants } from './toggle.tsx'

/*
 * Adapted from shadcn's base-nova ToggleGroup (shadcn 4.24.1). Changes from shadcn: no `size` and no
 * `spacing`. The toggles have the one size of Toggle and stand 4px apart, so the focus ring fits.
 */

const VariantContext: Context<ToggleVariant> = createContext<ToggleVariant>('default')

/** Every prop of `<div>`, and these. */
export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive> & {
  /** Names the group for screen readers, such as "Period". */
  'aria-label'?: string | undefined
  /** Which toggles are on, when your app decides: always a list. Needs `onValueChange`. */
  value?: readonly string[] | undefined
  /** Which toggles are on at first, when the group keeps track itself: always a list. */
  defaultValue?: readonly string[] | undefined
  /** Called with the list of toggles that are on. The list is empty when none is. */
  onValueChange?: ComponentProps<typeof ToggleGroupPrimitive>['onValueChange']
  /**
   * Lets several toggles be on at once.
   * @default false
   */
  multiple?: boolean | undefined
  /**
   * Whether the toggles stand side by side or on top of each other.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical' | undefined
  /**
   * The look of every toggle in the group, as in `Toggle`.
   * @default 'default'
   */
  variant?: ToggleVariant | undefined
}

/**
 * Holds toggles that belong together, such as "Day", "Week" and "Month" above a list.
 * @renders `<div role="group">`
 */
export function ToggleGroup({ className, variant = 'default', ...props }: ToggleGroupProps): ReactElement {
  return (
    <VariantContext value={variant}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        data-variant={variant}
        className={withClassName(
          'flex w-fit max-w-full flex-wrap items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
          className,
        )}
        {...props}
      />
    </VariantContext>
  )
}

/** Every prop of `<button>`, and these. */
export type ToggleGroupItemProps = ComponentProps<typeof TogglePrimitive> & {
  /** Names the toggle in the `value` of the group. */
  value?: string | undefined
  /**
   * Switches off this one toggle.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * One toggle of the group.
 * @renders `<button>`
 */
export function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps): ReactElement {
  const variant = use(VariantContext)
  return <TogglePrimitive data-slot="toggle-group-item" className={withClassName(toggleVariants({ variant }), className)} {...props} />
}
