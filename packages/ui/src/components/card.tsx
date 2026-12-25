import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { descriptionClass, titleClass } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Card (shadcn 4.24.1), with its own measures: 24px
 * padding, square, inside an ink edge. For the one card to see first, add `shadow-raised`. Changes from shadcn: the title can be a real
 * heading through `render`, and the footer has a hairline without a fill.
 */

/** Every prop of `<div>`, and these. */
export type CardProps = ComponentProps<'div'> & {
  /**
   * The space inside: `default` 24px, `sm` 16px.
   * @default 'default'
   */
  size?: 'default' | 'sm' | undefined
}

/**
 * A surface that groups things that belong together.
 * @renders `<div>`
 */
export function Card({ className, size = 'default', ...props }: CardProps): ReactElement {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        'flex flex-col gap-(--card-space) rounded-xl bg-card [--behind:var(--card)] py-(--card-space) font-body text-body font-normal text-card-foreground ring-1 ring-border',
        '[--card-space:--spacing(6)] data-[size=sm]:[--card-space:--spacing(4)]',
        // An image at the top or bottom reaches the edge.
        'has-[>img:first-child]:pt-0 has-[>img:last-child]:pb-0 [&>img:first-child]:rounded-t-xl [&>img:last-child]:rounded-b-xl',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type CardHeaderProps = ComponentProps<'div'>

/**
 * Title and description, with room for a `CardAction` on the right.
 * @renders `<div>`
 */
export function CardHeader({ className, ...props }: CardHeaderProps): ReactElement {
  return (
    <div
      data-slot="card-header"
      className={cn('grid auto-rows-min items-start gap-x-4 gap-y-1 px-(--card-space) has-data-[slot=card-action]:grid-cols-[1fr_auto]', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type CardTitleProps = useRender.ComponentProps<'div'> & {
  /** Makes the title a heading of the right level: `render={(props) => <h2 {...props} />}`. */
  render?: useRender.ComponentProps<'div'>['render']
}

/**
 * What the card is about.
 * @renders `<div>`
 */
export function CardTitle({ className, render, ref, ...props }: CardTitleProps): ReactElement | null {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: { 'data-slot': 'card-title', ...props, className: cn(titleClass, className) },
  })
}

/** Every prop of `<div>`. */
export type CardDescriptionProps = ComponentProps<'div'>

/**
 * One or two supporting sentences.
 * @renders `<div>`
 */
export function CardDescription({ className, ...props }: CardDescriptionProps): ReactElement {
  return <div data-slot="card-description" className={cn(descriptionClass, className)} {...props} />
}

/** Every prop of `<div>`. */
export type CardActionProps = ComponentProps<'div'>

/**
 * A control at the top right of the header.
 * @renders `<div>`
 */
export function CardAction({ className, ...props }: CardActionProps): ReactElement {
  return <div data-slot="card-action" className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)} {...props} />
}

/** Every prop of `<div>`. */
export type CardContentProps = ComponentProps<'div'>

/**
 * The body.
 * @renders `<div>`
 */
export function CardContent({ className, ...props }: CardContentProps): ReactElement {
  return <div data-slot="card-content" className={cn('px-(--card-space)', className)} {...props} />
}

/** Every prop of `<div>`. */
export type CardFooterProps = ComponentProps<'div'>

/**
 * Actions, under a hairline.
 * @renders `<div>`
 */
export function CardFooter({ className, ...props }: CardFooterProps): ReactElement {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex flex-wrap items-center gap-2.5 border-t border-border px-(--card-space) pt-(--card-space)', className)}
      {...props}
    />
  )
}
