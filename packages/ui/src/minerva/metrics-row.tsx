import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/*
 * The list is its own container, so the figures follow the width it gets and not the window: a row
 * beside an open sidebar is narrower than one on a page of the same window. Paper has room for four.
 *
 * Side by side, the three lines of all figures share their rows (subgrid). A name that needs two
 * lines then moves every figure down, not only its own.
 *
 * Four figures leave little room for German words. The browser hyphenates them in the language of the
 * page, but only from 12 letters on, so short words stay whole. Without a dictionary they just wrap.
 */

/** Every prop of `<dl>`. */
export type MetricsRowProps = ComponentProps<'dl'>

/**
 * Two to four key figures side by side, between two rules. Where there is little room, such as on a
 * phone, they stand under each other.
 * @renders `<dl>`
 */
export function MetricsRow({ className, ...props }: MetricsRowProps): ReactElement {
  return (
    <dl
      data-slot="metrics-row"
      className={cn(
        '@container grid w-full auto-cols-fr grid-flow-col grid-rows-[repeat(3,auto)] break-inside-avoid border-y border-border font-body font-normal hyphens-auto text-foreground wrap-anywhere [hyphenate-limit-chars:12_5_4]',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type MetricProps = ComponentProps<'div'>

/**
 * One figure: a `MetricLabel`, a `MetricValue` and a `MetricDescription`, in this order.
 * @renders `<div>`
 */
export function Metric({ className, ...props }: MetricProps): ReactElement {
  return (
    <div
      data-slot="metric"
      className={cn(
        'col-start-1 grid min-w-0 content-start gap-y-1 border-border py-4 not-first:border-t',
        '@xl:col-start-auto @xl:row-span-3 @xl:grid-rows-subgrid @xl:not-first:border-t-0 @xl:not-first:border-l @xl:not-first:pl-5 @xl:not-last:pr-5',
        'print:col-start-auto print:row-span-3 print:grid-rows-subgrid print:not-first:border-t-0 print:not-first:border-l print:not-first:pl-5 print:not-last:pr-5',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<dt>`. */
export type MetricLabelProps = ComponentProps<'dt'>

/**
 * What is counted, in a few words. It is set in capitals, so never put text from an email in it.
 * @renders `<dt>`
 */
export function MetricLabel({ className, ...props }: MetricLabelProps): ReactElement {
  return <dt data-slot="metric-label" className={cn(nameClass, 'min-w-0', className)} {...props} />
}

/** Every prop of `<dd>`. */
export type MetricValueProps = ComponentProps<'dd'>

/**
 * The figure with its unit in words, such as "3.8 hours", formatted by the app for its language.
 * @renders `<dd>`
 */
export function MetricValue({ className, ...props }: MetricValueProps): ReactElement {
  return <dd data-slot="metric-value" className={cn('min-w-0 font-display text-title font-black', className)} {...props} />
}

/** Every prop of `<dd>`. */
export type MetricDescriptionProps = ComponentProps<'dd'>

/**
 * What the figure is compared with, or what it is a part of: "18 a year ago", "in 912 reported emails".
 * @renders `<dd>`
 */
export function MetricDescription({ className, ...props }: MetricDescriptionProps): ReactElement {
  return <dd data-slot="metric-description" className={cn('min-w-0 text-label text-muted-foreground', className)} {...props} />
}
