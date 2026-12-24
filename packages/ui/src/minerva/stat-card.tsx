import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * After the owner's screenshot (OPEN-QUESTIONS P6-15): a quiet frame says what is counted, and the
 * white panel in it holds the number.
 */

export type StatCardProps = ComponentProps<'div'>

/** One figure and what it means. */
export function StatCard({ className, ...props }: StatCardProps): ReactElement {
  return (
    <div data-slot="stat-card" className={cn('flex min-w-0 flex-col rounded-xl bg-muted [--behind:var(--muted)] p-1 text-foreground', className)} {...props} />
  )
}

export type StatCardHeaderProps = ComponentProps<'div'>

/** The title and the description, on the frame. */
export function StatCardHeader({ className, ...props }: StatCardHeaderProps): ReactElement {
  return <div data-slot="stat-card-header" className={cn('flex flex-col px-5 py-4', className)} {...props} />
}

export type StatCardTitleProps = useRender.ComponentProps<'div'>

/** What is counted. Make it a heading of the right level: `render={(props) => <h2 {...props} />}`. */
export function StatCardTitle({ className, render, ref, ...props }: StatCardTitleProps): ReactElement | null {
  const titleProps = { 'data-slot': 'stat-card-title', ...props, className: cn('font-body text-lead font-light', className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

export type StatCardDescriptionProps = ComponentProps<'p'>

/** A few words: the period, or what the figure is compared with. */
export function StatCardDescription({ className, ...props }: StatCardDescriptionProps): ReactElement {
  return <p data-slot="stat-card-description" className={cn('font-body text-label font-light', className)} {...props} />
}

export type StatCardContentProps = ComponentProps<'div'>

/** The white panel: a StatCardValue and its facts, or a drawing. */
export function StatCardContent({ className, ...props }: StatCardContentProps): ReactElement {
  return (
    <div
      data-slot="stat-card-content"
      className={cn('flex min-w-0 flex-1 flex-col gap-4 rounded-xl bg-card [--behind:var(--card)] p-5 text-card-foreground ring-1 ring-border', className)}
      {...props}
    />
  )
}

export type StatCardValueProps = ComponentProps<'p'>

/** The figure, formatted by the app for its language, with a line under it. */
export function StatCardValue({ className, ...props }: StatCardValueProps): ReactElement {
  return (
    <p
      data-slot="stat-card-value"
      className={cn('border-border font-display text-h3 font-semibold wrap-anywhere not-last:border-b not-last:pb-4', className)}
      {...props}
    />
  )
}

export type StatCardFactsProps = ComponentProps<'ul'>

/** What the figure is made of: a few `<li>`. */
export function StatCardFacts({ className, ...props }: StatCardFactsProps): ReactElement {
  return <ul data-slot="stat-card-facts" className={cn('flex list-none flex-col gap-2 font-body text-body font-light', className)} {...props} />
}
