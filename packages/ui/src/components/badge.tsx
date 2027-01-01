import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Badge (shadcn 4.24.1). Changes from shadcn (ADR 0044):
 * - Five variants for a state, each a solid colour inside an ink edge. The words carry the meaning,
 *   the colour only helps to find it. `success` is never the verdict on an email.
 * - Bold capitals. `UntrustedText` inside a badge keeps its own letters.
 * - `color` shows a label that people name themselves (ADR 0060): a square, never a fill, and never beside a state.
 */

/** How much a badge stands out, or the state it names. */
export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'info' | 'success' | 'warning' | 'error' | 'suspicious'

/** The colours people can choose for a label of their own. */
export type LabelColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray'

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

/* Written out, so Tailwind finds the classes, and no value from outside ever becomes part of one. */
const squares: Record<LabelColor, string> = {
  red: 'bg-label-red',
  orange: 'bg-label-orange',
  yellow: 'bg-label-yellow',
  green: 'bg-label-green',
  blue: 'bg-label-blue',
  purple: 'bg-label-purple',
  gray: 'bg-label-gray',
}

interface VariantProps {
  /**
   * How much it stands out, or which state it names. A state always needs the word too, such as "Suspicious". `success`
   * is for something that worked, never for an email that looks safe. With `color` it is always `outline`.
   * @default 'default'
   */
  variant?: BadgeVariant | undefined
  color?: undefined
}

interface ColorProps {
  variant?: 'outline' | undefined
  /**
   * For a label that people named and coloured themselves, such as "Urgent": a small square in the colour they chose,
   * before the word. Never for a state, and only with `outline`. A colour that is not in the list shows no square.
   */
  color?: LabelColor | undefined
}

/** Every prop of `<span>`, and these. */
export type BadgeProps = Omit<useRender.ComponentProps<'span'>, 'color'> & {
  /** Renders another element, such as `<li>`. */
  render?: useRender.ComponentProps<'span'>['render']
} & (VariantProps | ColorProps)

/**
 * A short label on a thing: a category, a count, a state in words, or a label that people name and colour themselves.
 * @renders `<span>`
 */
export function Badge({
  className,
  color,
  variant = color === undefined ? 'default' : 'outline',
  render,
  ref,
  children,
  ...props
}: BadgeProps): ReactElement | null {
  // The colour may come from an import, so it can be anything at runtime.
  const square = typeof color === 'string' && variant === 'outline' && Object.hasOwn(squares, color) ? squares[color] : undefined
  const badgeProps = {
    'data-slot': 'badge',
    'data-variant': variant,
    ...props,
    children: square ? (
      <>
        <span data-slot="badge-color" aria-hidden="true" className={cn('size-2.5 shrink-0 forced-colors:hidden', square)} />
        {children}
      </>
    ) : (
      children
    ),
    className: cn(
      'inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md px-1.5 py-px font-body text-badge font-bold tracking-wide whitespace-nowrap uppercase ring-1 ring-inset',
      '[&>svg]:pointer-events-none [&>svg]:size-2.5',
      variants[variant],
      className,
    ),
  }
  return useRender({ defaultTagName: 'span', render, ref, props: badgeProps })
}
