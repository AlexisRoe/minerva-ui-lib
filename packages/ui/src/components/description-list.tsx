import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no DescriptionList. This one is a plain <dl> in Table's type and hairlines
 * (OPEN-QUESTIONS P4-13). HTML allows a <div> around each pair, so a pair stays together.
 */

export type DescriptionListProps = ComponentProps<'dl'>

/** Names and values of one thing. */
export function DescriptionList({ className, ...props }: DescriptionListProps): ReactElement {
  return <dl data-slot="description-list" className={cn('@container w-full font-body text-label font-light text-foreground', className)} {...props} />
}

export type DescriptionItemProps = ComponentProps<'div'>

/** One name with its value or values. Side by side where the list is at least 24rem wide, stacked below that. */
export function DescriptionItem({ className, ...props }: DescriptionItemProps): ReactElement {
  return (
    <div
      data-slot="description-item"
      className={cn('grid gap-x-4 gap-y-1 border-b border-border py-2.5 last:border-0 @sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]', className)}
      {...props}
    />
  )
}

export type DescriptionTermProps = ComponentProps<'dt'>

/** The name. */
export function DescriptionTerm({ className, ...props }: DescriptionTermProps): ReactElement {
  return <dt data-slot="description-term" className={cn('font-medium', className)} {...props} />
}

export type DescriptionDetailsProps = ComponentProps<'dd'>

/** The value. Long addresses break instead of running out of the list. */
export function DescriptionDetails({ className, ...props }: DescriptionDetailsProps): ReactElement {
  return <dd data-slot="description-details" className={cn('min-w-0 wrap-anywhere @sm:col-start-2', className)} {...props} />
}
