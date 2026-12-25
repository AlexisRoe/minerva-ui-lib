import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/*
 * Above the line stands what is counted, and below it the number.
 */

/** Every prop of `<div>`. */
export type StatCardProps = ComponentProps<'div'>

/**
 * One figure and what it means: its name above a line, the number below.
 * @renders `<div>`
 */
export function StatCard({ className, ...props }: StatCardProps): ReactElement {
  return (
    <div
      data-slot="stat-card"
      className={cn('flex min-w-0 flex-col rounded-xl bg-card [--behind:var(--card)] text-card-foreground ring-1 ring-border', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type StatCardHeaderProps = ComponentProps<'div'>

/**
 * Groups the title and the description.
 * @renders `<div>`
 */
export function StatCardHeader({ className, ...props }: StatCardHeaderProps): ReactElement {
  return <div data-slot="stat-card-header" className={cn('flex flex-col px-5 py-4', className)} {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type StatCardTitleProps = useRender.ComponentProps<'div'>

/**
 * What is counted. Make it a heading of the right level: `render={(props) => <h2 {...props} />}`.
 * @renders `<div>`
 */
export function StatCardTitle({ className, render, ref, ...props }: StatCardTitleProps): ReactElement | null {
  const titleProps = { 'data-slot': 'stat-card-title', ...props, className: cn(nameClass, className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

/** Every prop of `<p>`. */
export type StatCardDescriptionProps = ComponentProps<'p'>

/**
 * A few words: the period, or what the figure is compared with.
 * @renders `<p>`
 */
export function StatCardDescription({ className, ...props }: StatCardDescriptionProps): ReactElement {
  return <p data-slot="stat-card-description" className={cn('font-body text-label font-normal', className)} {...props} />
}

/** Every prop of `<div>`, and this one. */
export type StatCardContentProps = ComponentProps<'div'> & {
  /**
   * `horizontal` puts a drawing beside the figure: an `<svg>` after the `StatCardValue`, such as a `Sparkline`. Where a
   * long figure leaves no room, the drawing moves below it.
   * @default 'vertical'
   */
  orientation?: 'vertical' | 'horizontal' | undefined
}

/**
 * The part below the line: a `StatCardValue` and its facts, or a drawing.
 * @renders `<div>`
 */
export function StatCardContent({ orientation = 'vertical', className, ...props }: StatCardContentProps): ReactElement {
  return (
    <div
      data-slot="stat-card-content"
      data-orientation={orientation}
      className={cn(
        'group/stat-card-content flex min-w-0 flex-1 flex-col gap-4 border-t border-border p-5',
        // The drawing takes the right half, or what a longer figure leaves of it.
        orientation === 'horizontal' && 'flex-row flex-wrap content-start items-center *:[svg]:ms-auto *:[svg]:w-24 *:[svg]:max-w-1/2 *:[svg]:grow',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<p>`. */
export type StatCardValueProps = ComponentProps<'p'>

/**
 * The figure, formatted by the app for its language. A line follows when something comes below it.
 * @renders `<p>`
 */
export function StatCardValue({ className, ...props }: StatCardValueProps): ReactElement {
  return (
    <p
      data-slot="stat-card-value"
      className={cn(
        'border-border font-display text-h2 font-black wrap-anywhere not-last:border-b not-last:pb-4',
        'group-data-[orientation=horizontal]/stat-card-content:not-last:border-b-0 group-data-[orientation=horizontal]/stat-card-content:not-last:pb-0',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<ul>`. */
export type StatCardFactsProps = ComponentProps<'ul'>

/**
 * What the figure is made of: a few `<li>`.
 * @renders `<ul>`
 */
export function StatCardFacts({ className, ...props }: StatCardFactsProps): ReactElement {
  return <ul data-slot="stat-card-facts" className={cn('flex list-none flex-col gap-2 font-body text-body font-normal', className)} {...props} />
}
