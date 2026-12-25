import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { descriptionClass, titleClass } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Empty (shadcn 4.24.1), under the spec's name. Changes from shadcn:
 * the title can be a real heading through `render`, and the icon is large and stands without a tile.
 */

/** Every prop of `<div>`. */
export type EmptyStateProps = ComponentProps<'div'>

/**
 * Fills the place where content would be. It has no surface: put it in a `Card`, or on the page.
 * @renders `<div>`
 */
export function EmptyState({ className, ...props }: EmptyStateProps): ReactElement {
  return (
    <div
      data-slot="empty-state"
      className={cn('flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-6 p-6 text-center text-balance text-foreground', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type EmptyStateHeaderProps = ComponentProps<'div'>

/**
 * Icon, title and description.
 * @renders `<div>`
 */
export function EmptyStateHeader({ className, ...props }: EmptyStateHeaderProps): ReactElement {
  return <div data-slot="empty-state-header" className={cn('flex max-w-sm flex-col items-center gap-2', className)} {...props} />
}

/** Every prop of `<div>`. */
export type EmptyStateMediaProps = ComponentProps<'div'>

/**
 * One icon from `/icons`, shown at 48px. It is decoration, hidden from screen readers.
 * @renders `<div>`
 */
export function EmptyStateMedia({ className, ...props }: EmptyStateMediaProps): ReactElement {
  return (
    <div
      data-slot="empty-state-media"
      aria-hidden="true"
      className={cn(
        'mb-2 flex size-14 shrink-0 items-center justify-center ring-1 ring-border [&_svg]:size-6 [&_svg_*]:[stroke-width:2px] [&_svg_*]:[vector-effect:non-scaling-stroke]',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type EmptyStateTitleProps = useRender.ComponentProps<'div'> & {
  /** Makes the title a heading of the right level: `render={(props) => <h2 {...props} />}`. */
  render?: useRender.ComponentProps<'div'>['render']
}

/**
 * What is not here, in a few words.
 * @renders `<div>`
 */
export function EmptyStateTitle({ className, render, ref, ...props }: EmptyStateTitleProps): ReactElement | null {
  const titleProps = { 'data-slot': 'empty-state-title', ...props, className: cn(titleClass, className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

/** Every prop of `<p>`. */
export type EmptyStateDescriptionProps = ComponentProps<'p'>

/**
 * Why it is empty, or what will appear here.
 * @renders `<p>`
 */
export function EmptyStateDescription({ className, ...props }: EmptyStateDescriptionProps): ReactElement {
  return <p data-slot="empty-state-description" className={cn(descriptionClass, className)} {...props} />
}

/** Every prop of `<div>`. */
export type EmptyStateContentProps = ComponentProps<'div'>

/**
 * The next step: a button or a link.
 * @renders `<div>`
 */
export function EmptyStateContent({ className, ...props }: EmptyStateContentProps): ReactElement {
  return <div data-slot="empty-state-content" className={cn('flex max-w-sm flex-wrap items-center justify-center gap-2.5', className)} {...props} />
}
