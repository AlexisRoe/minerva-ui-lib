import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Bubble (shadcn 4.24.1). Changes from shadcn:
 * - `default` is the ground reversed, as in Badge, and not the primary fill: violet on Midnight marks
 *   the suggested next step (DESIGN.md).
 * - In `destructive` the words keep the full ink, as in Alert (ADR 0029).
 * - No `tinted` variant: it mixes a colour that is no token. No BubbleReactions.
 */

/** How much a bubble stands out. */
export type BubbleVariant = 'default' | 'secondary' | 'muted' | 'outline' | 'ghost' | 'destructive'

/** Every prop of `<div>`, and these. */
export type BubbleProps = ComponentProps<'div'> & {
  /**
   * How much it stands out. Never for the verdict on an email.
   * @default 'default'
   */
  variant?: BubbleVariant | undefined
  /**
   * The side it stands on. Inside a `Message` it follows the message.
   * @default 'start'
   */
  align?: 'start' | 'end' | undefined
}

/**
 * One thing that somebody said. At most four fifths of the width. Put the words in a
 * `BubbleContent`.
 * @renders `<div>`
 */
export function Bubble({ className, variant = 'default', align = 'start', ...props }: BubbleProps): ReactElement {
  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      className={cn(
        'group/bubble relative flex w-fit max-w-4/5 min-w-0 flex-col gap-1 data-[variant=ghost]:max-w-full',
        'group-data-[align=end]/message:self-end data-[align=end]:self-end',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type BubbleContentProps = useRender.ComponentProps<'div'> & {
  /** Makes the bubble a choice that people can press: `render={<button type="button" />}`. */
  render?: useRender.ComponentProps<'div'>['render']
}

/**
 * The words, and the fill.
 * @renders `<div>`
 */
export function BubbleContent({ className, render, ref, ...props }: BubbleContentProps): ReactElement | null {
  const contentProps = {
    'data-slot': 'bubble-content',
    ...props,
    className: cn(
      'w-fit max-w-full min-w-0 rounded-xl px-4 py-2 font-body text-body font-normal wrap-anywhere text-foreground no-underline group-data-[align=end]/bubble:self-end',
      'group-data-[variant=default]/bubble:bg-foreground group-data-[variant=default]/bubble:text-background',
      'group-data-[variant=secondary]/bubble:bg-(--secondary-on-card)',
      'group-data-[variant=muted]/bubble:bg-muted',
      'group-data-[variant=outline]/bubble:bg-card group-data-[variant=outline]/bubble:ring-1 group-data-[variant=outline]/bubble:ring-border group-data-[variant=outline]/bubble:ring-inset',
      'group-data-[variant=ghost]/bubble:rounded-none group-data-[variant=ghost]/bubble:p-0',
      'group-data-[variant=destructive]/bubble:bg-destructive/10',
      // A bubble to press. The night focus ring is a shadow, so it is set after the outline's ring.
      '[&:is(button,a)]:cursor-pointer [&:is(button,a)]:text-left [&:is(button,a)]:transition-colors [&:is(button,a)]:duration-120 pointer-coarse:[&:is(button,a)]:min-h-11',
      '[&:is(button,a)]:hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_10%)] group-data-[variant=default]/bubble:[&:is(button,a)]:hover:bg-foreground/80',
      'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
      className,
    ),
  }
  return useRender({ defaultTagName: 'div', render, ref, props: contentProps })
}

/** Every prop of `<div>`. */
export type BubbleGroupProps = ComponentProps<'div'>

/**
 * Several bubbles from the same person, 8px apart.
 * @renders `<div>`
 */
export function BubbleGroup({ className, ...props }: BubbleGroupProps): ReactElement {
  return <div data-slot="bubble-group" className={cn('flex min-w-0 flex-col gap-2', className)} {...props} />
}
