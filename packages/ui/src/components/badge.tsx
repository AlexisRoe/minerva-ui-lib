import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Badge (shadcn 4.24.1). Changes from shadcn (ADR 0044):
 * - Five variants for a state, each a solid colour inside an ink edge. The words carry the meaning,
 *   the colour only helps to find it. `success` is never the verdict on an email.
 * - Bold capitals. `UntrustedText` inside a badge keeps its own letters.
 */

/** How much a badge stands out, or the state it names. */
export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'info' | 'success' | 'warning' | 'error' | 'suspicious'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-foreground text-background ring-foreground',
  secondary: 'bg-(--secondary-on-card) text-foreground ring-transparent',
  outline: 'text-foreground ring-border',
  info: 'bg-info text-info-foreground ring-border',
  success: 'bg-success text-success-foreground ring-border',
  warning: 'bg-warning text-warning-foreground ring-border',
  error: 'bg-error text-error-foreground ring-border',
  suspicious: 'bg-suspicious text-suspicious-foreground ring-border',
}

/** Every prop of `<span>`, and these. */
export type BadgeProps = useRender.ComponentProps<'span'> & {
  /**
   * How much it stands out, or which state it names. A state always needs the word too, such as "Suspicious". `success`
   * is for something that worked, never for an email that looks safe.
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
      'inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md px-1.5 py-px font-body text-badge font-bold tracking-wide whitespace-nowrap uppercase ring-1 ring-inset',
      '[&>svg]:pointer-events-none [&>svg]:size-2.5',
      variants[variant],
      className,
    ),
  }
  return useRender({ defaultTagName: 'span', render, ref, props: badgeProps })
}
