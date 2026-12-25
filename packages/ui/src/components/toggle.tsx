import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { cva } from 'class-variance-authority'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/*
 * Adapted from shadcn's base-nova Toggle (shadcn 4.24.1). Changes from shadcn: when it is on, the
 * ground is reversed, as in Switch, because shadcn's `muted` fill cannot be seen on the light ground. There is
 * one size, 36px, and 44px on touch screens.
 */

/** `outline` gives a toggle an edge, for one that stands alone. */
export type ToggleVariant = 'default' | 'outline'

/**
 * The classes of a toggle, for another element that should look like one.
 * @param props - `variant`, as in `Toggle`
 */
export const toggleVariants: (props?: { variant?: ToggleVariant | undefined }) => string = cva(
  [
    'inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-2.5 py-2 whitespace-nowrap select-none',
    nameClass,
    'text-foreground transition-colors duration-120 pointer-coarse:min-h-11 pointer-coarse:min-w-11',
    'not-data-pressed:hover:bg-accent data-pressed:bg-foreground data-pressed:text-background',
    'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
    'data-disabled:pointer-events-none data-disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
  ],
  {
    variants: { variant: { default: '', outline: 'bg-card ring-1 ring-input ring-inset' } },
    defaultVariants: { variant: 'default' },
  },
)

/** Every prop of `<button>`, and these. */
export type ToggleProps = ComponentProps<typeof TogglePrimitive> & {
  /**
   * `outline` has a thin edge. Use it for a toggle that stands alone.
   * @default 'default'
   */
  variant?: ToggleVariant | undefined
  /** Whether it is on, when your app decides. Needs `onPressedChange`. */
  pressed?: boolean | undefined
  /**
   * Whether it is on at first, when the toggle keeps track itself.
   * @default false
   */
  defaultPressed?: boolean | undefined
  /** Called with the new state when people press it. */
  onPressedChange?: ComponentProps<typeof TogglePrimitive>['onPressedChange']
  /**
   * Switches the button off, so nobody can press it. Say nearby why.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * A button that stays on until it is pressed again and changes what is on the screen, such as "Unread only".
 * @renders `<button>`
 */
export function Toggle({ className, variant = 'default', ...props }: ToggleProps): ReactElement {
  return <TogglePrimitive data-slot="toggle" data-variant={variant} className={withClassName(toggleVariants({ variant }), className)} {...props} />
}
