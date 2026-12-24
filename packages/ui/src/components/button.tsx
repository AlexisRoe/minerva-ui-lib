import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva } from 'class-variance-authority'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/** How much a button stands out, and what it is for. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive'

/*
 * Adapted from shadcn's base-nova Button (shadcn 4.24.1). Every colour, radius and shadow is a
 * Minerva token. Fills are semantic variables, so the same variant is the Ink button on Paper and
 * the violet CTA on Midnight (DESIGN.md, Colour). Focus comes from the base layer in
 * styles.css; never set outline-none here.
 *
 */

/**
 * The button's classes, for a link that should look like a button. Never render a link through
 * `Button` itself: it would be announced as a button.
 * @param props - `variant`, as in `Button`
 */
export const buttonVariants: (props?: { variant?: ButtonVariant | undefined }) => string = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 whitespace-nowrap select-none',
    'font-body text-label font-light',
    // shadcn's interaction: the fill changes on hover, and the button moves down 1px while pressed.
    // Each fill sits on its flat colour, so the hover colour fades in without passing through
    // transparent. Reduced motion keeps the button still.
    'cursor-pointer transition-[color,background-color,translate] duration-120 active:not-aria-[haspopup]:translate-y-px motion-reduce:active:translate-y-0',
    // 24px is the minimum target; main touch actions get 44px on a coarse pointer (spec 6.1, rule 5).
    'min-h-6 pointer-coarse:min-h-11',
    // The night focus ring is a box shadow in the base layer. The fill's inset shadow would replace
    // it, so the button sets the ring itself.
    'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
    'data-disabled:pointer-events-none data-disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
  ],
  {
    variants: {
      variant: {
        // shadcn: hover:bg-primary/80. The gradient gives way to the flat colour at 80%.
        primary: 'bg-primary [background-image:var(--primary-fill)] text-primary-foreground shadow-primary-inset hover:bg-primary/80 hover:bg-none',
        // White with an Ink border on Paper, Night Card with a white one on Midnight, where a
        // white button would outshine the violet one. The border is an
        // inset ring, so the button is as high as the others. shadcn: mixed with 5% of the ink on hover.
        secondary:
          'bg-secondary text-secondary-foreground ring-1 ring-foreground ring-inset hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
        // A flat red with a label that reads on each ground (ADR 0024). Hover mixes in the ink, not
        // transparency: at 80% the label would lose contrast.
        destructive: 'bg-destructive text-destructive-foreground hover:bg-[color-mix(in_oklab,var(--destructive),var(--foreground)_10%)]',
        // shadcn: hover:bg-muted, which cannot be seen on Paper (ADR 0035).
        ghost: 'bg-transparent text-foreground hover:bg-accent hover:text-foreground',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

/** Every prop of `<button>`, and these. */
export type ButtonProps = ComponentProps<typeof ButtonPrimitive> & {
  /**
   * `primary` is the one call to action in a view. `secondary` is the paired alternative, white with a border.
   * `ghost` is a quiet action without a fill. `destructive` confirms an action that cannot be
   * undone, only inside a Dialog with `variant="alert"`.
   * @default 'primary'
   */
  variant?: ButtonVariant | undefined
  /**
   * Switches the button off. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
  /** Renders another element with the button's styles and behaviour. Not for links: they would be announced as buttons. */
  render?: ComponentProps<typeof ButtonPrimitive>['render']
  /** Layout only, such as `mt-6 w-full`. */
  className?: ComponentProps<typeof ButtonPrimitive>['className']
}

/** Starts an action. Name it in the label: "Report email", not "Submit". */
export function Button({ className, variant = 'primary', ...props }: ButtonProps): ReactElement {
  return <ButtonPrimitive data-slot="button" data-variant={variant} className={withClassName(buttonVariants({ variant }), className)} {...props} />
}
