import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/*
 * shadcn has no DescriptionList. This one is a plain <dl> in Table's type and hairlines.
 * HTML allows a <div> around each pair, so a pair stays together.
 */

/** Every prop of `<dl>`. */
export type DescriptionListProps = ComponentProps<'dl'>

/**
 * The details of one thing, as names and values.
 * @renders `<dl>`
 */
export function DescriptionList({ className, ...props }: DescriptionListProps): ReactElement {
  return <dl data-slot="description-list" className={cn('@container w-full font-body text-label font-normal text-foreground', className)} {...props} />
}

/** Every prop of `<div>`. */
export type DescriptionItemProps = ComponentProps<'div'>

/**
 * One name with its value or values, with a hairline below.
 * @renders `<div>`
 */
export function DescriptionItem({ className, ...props }: DescriptionItemProps): ReactElement {
  return (
    <div
      data-slot="description-item"
      className={cn('grid gap-x-4 gap-y-1 border-b border-border py-2.5 last:border-0 @sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]', className)}
      {...props}
    />
  )
}

/** Every prop of `<dt>`. */
export type DescriptionTermProps = ComponentProps<'dt'>

/**
 * The name.
 * @renders `<dt>`
 */
export function DescriptionTerm({ className, ...props }: DescriptionTermProps): ReactElement {
  return <dt data-slot="description-term" className={cn(nameClass, className)} {...props} />
}

/** Every prop of `<dd>`. */
export type DescriptionDetailsProps = ComponentProps<'dd'>

/**
 * The value. Use more than one for several values. Long addresses break instead of running out of
 * the list.
 * @renders `<dd>`
 */
export function DescriptionDetails({ className, ...props }: DescriptionDetailsProps): ReactElement {
  return <dd data-slot="description-details" className={cn('min-w-0 wrap-anywhere @sm:col-start-2', className)} {...props} />
}
