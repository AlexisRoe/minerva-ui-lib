import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Skeleton (shadcn 4.24.1). Changes from shadcn: the darker chip
 * fill, because `muted` cannot be seen on the light ground, and it is hidden from screen readers.
 */

/** Every prop of `<div>`, and this one. */
export type SkeletonProps = ComponentProps<'div'> & {
  /** Height and width, such as `h-4 w-full`. It has no size of its own. */
  className?: string | undefined
}

/**
 * Holds the place of something that is loading, so the page does not jump when it arrives.
 * @renders `<div>`
 */
export function Skeleton({ className, ...props }: SkeletonProps): ReactElement {
  return <div data-slot="skeleton" aria-hidden="true" className={cn('animate-pulse rounded-md bg-(--secondary-on-card)', className)} {...props} />
}
