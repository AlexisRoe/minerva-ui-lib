import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Skeleton (shadcn 4.24.1). Changes from shadcn: the darker chip
 * fill, because `muted` cannot be seen on Paper, and it is hidden from screen readers.
 */

export type SkeletonProps = ComponentProps<'div'>

/** Holds the place of something that is loading. Give it the size of what will appear. */
export function Skeleton({ className, ...props }: SkeletonProps): ReactElement {
  return <div data-slot="skeleton" aria-hidden="true" className={cn('animate-pulse rounded-md bg-(--secondary-on-card)', className)} {...props} />
}
