import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { descriptionClass, titleClass } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Empty (shadcn 4.24.1), under the spec's name. Changes from shadcn:
 * the title can be a real heading through `render`, and the icon tile takes the darker chip fill,
 * because `muted` cannot be seen on Paper.
 */

export type EmptyStateProps = ComponentProps<'div'>

/** Stands where content would be. It brings no surface of its own. */
export function EmptyState({ className, ...props }: EmptyStateProps): ReactElement {
  return (
    <div
      data-slot="empty-state"
      className={cn('flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-6 p-6 text-center text-balance text-foreground', className)}
      {...props}
    />
  )
}

export type EmptyStateHeaderProps = ComponentProps<'div'>

/** Icon, title and description. */
export function EmptyStateHeader({ className, ...props }: EmptyStateHeaderProps): ReactElement {
  return <div data-slot="empty-state-header" className={cn('flex max-w-sm flex-col items-center gap-2', className)} {...props} />
}

export type EmptyStateMediaProps = ComponentProps<'div'>

/** A tile for one icon, as decoration. */
export function EmptyStateMedia({ className, ...props }: EmptyStateMediaProps): ReactElement {
  return (
    <div
      data-slot="empty-state-media"
      aria-hidden="true"
      className={cn('mb-2 flex size-10 shrink-0 items-center justify-center rounded-md bg-(--secondary-on-card) [&_svg:not([class*=size-])]:size-5', className)}
      {...props}
    />
  )
}

export type EmptyStateTitleProps = useRender.ComponentProps<'div'>

/** What is not here, in a few words. Make it a heading: `render={(props) => <h2 {...props} />}`. */
export function EmptyStateTitle({ className, render, ref, ...props }: EmptyStateTitleProps): ReactElement | null {
  const titleProps = { 'data-slot': 'empty-state-title', ...props, className: cn(titleClass, className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

export type EmptyStateDescriptionProps = ComponentProps<'p'>

/** Why it is empty, or what will appear here. */
export function EmptyStateDescription({ className, ...props }: EmptyStateDescriptionProps): ReactElement {
  return <p data-slot="empty-state-description" className={cn(descriptionClass, className)} {...props} />
}

export type EmptyStateContentProps = ComponentProps<'div'>

/** The next step: a button or a link. */
export function EmptyStateContent({ className, ...props }: EmptyStateContentProps): ReactElement {
  return <div data-slot="empty-state-content" className={cn('flex max-w-sm flex-wrap items-center justify-center gap-2.5', className)} {...props} />
}
