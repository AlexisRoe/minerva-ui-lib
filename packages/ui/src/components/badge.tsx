import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Badge (shadcn 4.24.1). There is no `success`, `warning` or
 * `danger` variant, and no red one: a verdict is words (spec 6.3). `default` is the ground reversed
 * and not the primary fill, because violet on Midnight marks the suggested next step.
 */

/** How much a badge stands out. */
export type BadgeVariant = 'default' | 'secondary' | 'outline'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-foreground text-background',
  secondary: 'bg-(--secondary-on-card) text-foreground',
  outline: 'text-foreground ring-1 ring-border ring-inset',
}

/** Every prop of `<span>`, and these. */
export type BadgeProps = useRender.ComponentProps<'span'> & {
  /**
   * How much it stands out. It never says whether something is good or bad.
   * @default 'default'
   */
  variant?: BadgeVariant | undefined
  /** Renders another element, such as `<li>`. */
  render?: useRender.ComponentProps<'span'>['render']
}

/**
 * A short label on a thing: a category, a count, or a state in words.
 * @renders `<span>`
 */
export function Badge({ className, variant = 'default', render, ref, ...props }: BadgeProps): ReactElement | null {
  const badgeProps = {
    'data-slot': 'badge',
    'data-variant': variant,
    ...props,
    className: cn(
      'inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md px-2 py-0.5 font-body text-caption font-medium whitespace-nowrap',
      '[&>svg]:pointer-events-none [&>svg]:size-3',
      variants[variant],
      className,
    ),
  }
  return useRender({ defaultTagName: 'span', render, ref, props: badgeProps })
}
