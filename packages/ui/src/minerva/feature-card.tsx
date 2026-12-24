import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { descriptionClass } from '../lib/overlay.tsx'

/*
 * 32px between the copy and the product view, and a heading that differs
 * from its paragraph by ink and not by weight. For a card with actions, use Card.
 */

/** Every prop of `<div>`. */
export type FeatureCardProps = ComponentProps<'div'>

/**
 * Introduces one thing: a capability, a team summary, a lesson. Copy first, a product view beneath.
 * @renders `<div>`
 */
export function FeatureCard({ className, ...props }: FeatureCardProps): ReactElement {
  return (
    <div
      data-slot="feature-card"
      className={cn('flex min-w-0 flex-col gap-8 rounded-xl bg-card [--behind:var(--card)] p-6 text-card-foreground shadow-card', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type FeatureCardHeaderProps = ComponentProps<'div'>

/**
 * The copy: an `InfoFlag` if you need one, the title and the description.
 * @renders `<div>`
 */
export function FeatureCardHeader({ className, ...props }: FeatureCardHeaderProps): ReactElement {
  return <div data-slot="feature-card-header" className={cn('flex flex-col items-start gap-2', className)} {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type FeatureCardTitleProps = useRender.ComponentProps<'div'>

/**
 * The name of the thing. Make it a heading of the right level: `render={(props) => <h3 {...props} />}`.
 * @renders `<div>`
 */
export function FeatureCardTitle({ className, render, ref, ...props }: FeatureCardTitleProps): ReactElement | null {
  const titleProps = { 'data-slot': 'feature-card-title', ...props, className: cn('font-body text-lead font-light', className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

/** Every prop of `<p>`. */
export type FeatureCardDescriptionProps = ComponentProps<'p'>

/**
 * What it does for people, in one or two sentences.
 * @renders `<p>`
 */
export function FeatureCardDescription({ className, ...props }: FeatureCardDescriptionProps): ReactElement {
  return <p data-slot="feature-card-description" className={cn(descriptionClass, className)} {...props} />
}

/** Every prop of `<div>`. */
export type FeatureCardViewProps = ComponentProps<'div'>

/**
 * The product view: a piece of the real interface, such as a calendar or a list.
 * @renders `<div>`
 */
export function FeatureCardView({ className, ...props }: FeatureCardViewProps): ReactElement {
  return <div data-slot="feature-card-view" className={cn('min-w-0', className)} {...props} />
}
