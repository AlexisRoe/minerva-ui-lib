import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * A quiet frame says what is counted, and the
 * white panel in it holds the number.
 */

/** Every prop of `<div>`. */
export type StatCardProps = ComponentProps<'div'>

/**
 * One figure and what it means: a quiet frame around a white panel.
 * @renders `<div>`
 */
export function StatCard({ className, ...props }: StatCardProps): ReactElement {
  return (
    <div data-slot="stat-card" className={cn('flex min-w-0 flex-col rounded-xl bg-muted [--behind:var(--muted)] p-1 text-foreground', className)} {...props} />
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
  const titleProps = { 'data-slot': 'stat-card-title', ...props, className: cn('font-body text-lead font-light', className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

/** Every prop of `<p>`. */
export type StatCardDescriptionProps = ComponentProps<'p'>

/**
 * A few words: the period, or what the figure is compared with.
 * @renders `<p>`
 */
export function StatCardDescription({ className, ...props }: StatCardDescriptionProps): ReactElement {
  return <p data-slot="stat-card-description" className={cn('font-body text-label font-light', className)} {...props} />
}

/** Every prop of `<div>`. */
export type StatCardContentProps = ComponentProps<'div'>

/**
 * The white panel: a `StatCardValue` and its facts, or a drawing.
 * @renders `<div>`
 */
export function StatCardContent({ className, ...props }: StatCardContentProps): ReactElement {
  return (
    <div
      data-slot="stat-card-content"
      className={cn('flex min-w-0 flex-1 flex-col gap-4 rounded-lg bg-card [--behind:var(--card)] p-5 text-card-foreground ring-1 ring-border', className)}
      {...props}
    />
  )
}

/** Every prop of `<p>`. */
export type StatCardValueProps = ComponentProps<'p'>

/**
 * The figure, formatted by the app for its language. A line follows when something comes after it.
 * @renders `<p>`
 */
export function StatCardValue({ className, ...props }: StatCardValueProps): ReactElement {
  return (
    <p
      data-slot="stat-card-value"
      className={cn('border-border font-display text-h3 font-semibold wrap-anywhere not-last:border-b not-last:pb-4', className)}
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
  return <ul data-slot="stat-card-facts" className={cn('flex list-none flex-col gap-2 font-body text-body font-light', className)} {...props} />
}
