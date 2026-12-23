import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Alert (shadcn 4.24.1). Changes from shadcn:
 * - In the `destructive` variant only the icon and the title are red (ADR 0029). The description
 *   keeps the full ink, because it is there to be read.
 * - The action stands beside the text, or below it on narrow screens, and never over it.
 */

export type AlertVariant = 'default' | 'destructive'

export type AlertProps = ComponentProps<'div'> & {
  /**
   * `destructive` is red, for something that failed. Never for the verdict on an email.
   * @default 'default'
   */
  variant?: AlertVariant | undefined
}

/**
 * A message in the page. Screen readers read it at once when it appears. For something less urgent
 * set `role="status"`, and for text that is there from the start `role="note"`.
 */
export function Alert({ className, variant = 'default', role = 'alert', ...props }: AlertProps): ReactElement {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={role}
      className={cn(
        'grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-y-1 rounded-lg bg-card p-4 font-body text-label font-light text-card-foreground shadow-card ring-1 ring-border',
        // Secondary buttons on a white card take the darker fill (DESIGN.md, Secondary Button).
        '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
        '[&>svg]:col-start-1 [&>svg]:row-span-3 [&>svg]:mt-0.5 [&>svg]:mr-2.5 [&>svg]:size-4',
        'data-[variant=destructive]:[&>svg]:text-destructive data-[variant=destructive]:*:data-[slot=alert-title]:text-destructive',
        className,
      )}
      {...props}
    />
  )
}

export type AlertTitleProps = ComponentProps<'div'>

/** What happened, in a few words. */
export function AlertTitle({ className, ...props }: AlertTitleProps): ReactElement {
  return <div data-slot="alert-title" className={cn('col-start-2 font-medium', className)} {...props} />
}

export type AlertDescriptionProps = ComponentProps<'div'>

/** What it means, and what to do. */
export function AlertDescription({ className, ...props }: AlertDescriptionProps): ReactElement {
  return <div data-slot="alert-description" className={cn('col-start-2 wrap-anywhere', className)} {...props} />
}

export type AlertActionProps = ComponentProps<'div'>

/** One button or link that helps. */
export function AlertAction({ className, ...props }: AlertActionProps): ReactElement {
  return (
    <div
      data-slot="alert-action"
      className={cn('col-start-2 mt-2.5 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:ml-4 sm:self-center', className)}
      {...props}
    />
  )
}
