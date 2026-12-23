import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva } from 'class-variance-authority'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Button (shadcn 4.24.1). Every colour, radius and shadow is a
 * Minerva token. Fills are semantic variables, so the same variant is the Ink button on Paper and
 * the violet CTA on Midnight (DESIGN.md, Components). Focus comes from the base layer in
 * styles.css; never set outline-none here.
 */
const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 whitespace-nowrap select-none',
    'font-body text-label font-light',
    // Tailwind v4 leaves buttons with the default arrow; Minerva shows the pointer.
    'cursor-pointer data-disabled:cursor-not-allowed',
    // 24px is the minimum target; main touch actions get 44px on a coarse pointer (spec 6.1, rule 5).
    'min-h-6 pointer-coarse:min-h-11',
    'data-disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
  ],
  {
    variants: {
      variant: {
        // Hover and active: one surface step up, no movement (spec 5.3). The fills swap between a
        // gradient and a flat colour, which cannot be animated: a transition would fade through
        // transparent and the label would flicker. So the swap is instant; ghost fades over 120ms.
        primary: [
          'text-primary-foreground shadow-primary-inset',
          '[background:var(--primary-fill)] hover:[background:var(--primary-fill-hover)] active:[background:var(--primary-fill-hover)]',
          'data-disabled:hover:[background:var(--primary-fill)]',
        ],
        secondary: [
          'text-secondary-foreground shadow-secondary-inset',
          '[background:var(--secondary-fill)] hover:[background:var(--secondary-fill-hover)] active:[background:var(--secondary-fill-hover)]',
          'data-disabled:hover:[background:var(--secondary-fill)]',
        ],
        ghost:
          'bg-transparent text-foreground transition-colors duration-120 hover:bg-accent hover:text-accent-foreground active:bg-accent data-disabled:hover:bg-transparent',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> & {
  /**
   * `primary` is the one call to action in a view. `secondary` is the paired alternative.
   * `ghost` is a quiet action without a fill.
   * @default 'primary'
   */
  variant?: ButtonVariant | undefined
}

/** A button. Name the action in the label: "Report email", not "Submit". */
export function Button({ className, variant = 'primary', ...props }: ButtonProps): ReactElement {
  return <ButtonPrimitive data-slot="button" data-variant={variant} className={withClassName(buttonVariants({ variant }), className)} {...props} />
}
