import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/* The whole tile is the link, checked as in Link (spec 8.2). */

/** The props of `SafeLink`. */
export type TopicTileProps = SafeLinkProps

/**
 * Opens a training topic. The whole tile is the link, and the target is checked, as in `Link`.
 * @renders `<a>`
 */
export function TopicTile({ className, ...props }: TopicTileProps): ReactElement {
  return (
    <SafeLink
      data-slot="topic-tile"
      className={cn(
        'flex min-w-0 flex-col items-center gap-6 rounded-xl bg-card px-2 py-7 text-center text-card-foreground no-underline ring-1 ring-border',
        'transition-colors duration-120 hover:bg-accent',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<span>`. */
export type TopicTileIconProps = ComponentProps<'span'>

/**
 * Holds one icon of 20px. It is decoration, so screen readers skip it.
 * @renders `<span>`
 */
export function TopicTileIcon({ className, ...props }: TopicTileIconProps): ReactElement {
  return <span data-slot="topic-tile-icon" aria-hidden="true" className={cn('flex shrink-0 items-center justify-center', className)} {...props} />
}

/** Every prop of `<span>`. */
export type TopicTileTitleProps = ComponentProps<'span'>

/**
 * The name of the topic, and of the link, in one to three words.
 * @renders `<span>`
 */
export function TopicTileTitle({ className, ...props }: TopicTileTitleProps): ReactElement {
  return (
    <span
      data-slot="topic-tile-title"
      // 14px with 18.2px lines and normal spacing: the caption has its own voice.
      className={cn('max-w-full font-body text-label leading-[1.3] font-bold tracking-normal wrap-break-word', className)}
      {...props}
    />
  )
}
