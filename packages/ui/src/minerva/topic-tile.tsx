import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/* DESIGN.md, Training Topic Tile. The whole tile is the link, checked as in Link (spec 8.2). */

export type TopicTileProps = SafeLinkProps

/** A training topic to open: an icon over a short name. */
export function TopicTile({ className, ...props }: TopicTileProps): ReactElement {
  return (
    <SafeLink
      data-slot="topic-tile"
      className={cn(
        'flex min-w-0 flex-col items-center gap-6 rounded-xl bg-card px-2 py-7 text-center text-card-foreground no-underline shadow-card',
        'transition-colors duration-120 hover:bg-accent',
        className,
      )}
      {...props}
    />
  )
}

export type TopicTileIconProps = ComponentProps<'span'>

/** A square behind one icon, as decoration. */
export function TopicTileIcon({ className, ...props }: TopicTileIconProps): ReactElement {
  return (
    <span
      data-slot="topic-tile-icon"
      aria-hidden="true"
      className={cn('flex size-10 shrink-0 items-center justify-center rounded-md bg-(--secondary-on-card)', className)}
      {...props}
    />
  )
}

export type TopicTileTitleProps = ComponentProps<'span'>

/** The name of the topic, in one to three words. */
export function TopicTileTitle({ className, ...props }: TopicTileTitleProps): ReactElement {
  return (
    <span
      data-slot="topic-tile-title"
      // 14px with 18.2px lines and normal spacing: the caption has its own voice (DESIGN.md, --font-ui).
      className={cn('max-w-full font-ui text-label leading-[1.3] font-semibold tracking-normal wrap-break-word', className)}
      {...props}
    />
  )
}
