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

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive> & {
  /**
   * The look of every toggle in the group.
   * @default 'default'
   */
  variant?: ToggleVariant | undefined
}

/** Toggles that belong together. One can be on, or several with `multiple`. Name it with `aria-label`. */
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

export type ToggleGroupItemProps = ComponentProps<typeof TogglePrimitive>

/** One toggle. Its `value` is what the group reports. */
export function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps): ReactElement {
  const variant = use(VariantContext)
  return <TogglePrimitive data-slot="toggle-group-item" className={withClassName(toggleVariants({ variant }), className)} {...props} />
}
