import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Message (shadcn 4.24.1). Changes from shadcn: header and footer are
 * in full ink, because the muted ink is too weak for 12px text, and the avatar has no fill of its own,
 * because Avatar brings one.
 */

export type MessageProps = ComponentProps<'div'> & {
  /**
   * The side it stands on: `end` for the person who is reading, `start` for everybody else.
   * @default 'start'
   */
  align?: 'start' | 'end' | undefined
}

/** One turn in a conversation: who, what and when. */
export function Message({ className, align = 'start', ...props }: MessageProps): ReactElement {
  return (
    <div
      data-slot="message"
      data-align={align}
      className={cn('group/message relative flex w-full min-w-0 gap-2 font-body text-body font-light data-[align=end]:flex-row-reverse', className)}
      {...props}
    />
  )
}

export type MessageGroupProps = ComponentProps<'div'>

/** Messages that follow each other closely, from the same person. */
export function MessageGroup({ className, ...props }: MessageGroupProps): ReactElement {
  return <div data-slot="message-group" className={cn('flex min-w-0 flex-col gap-2', className)} {...props} />
}

export type MessageAvatarProps = ComponentProps<'div'>

/** An Avatar beside the message, level with its last bubble. */
export function MessageAvatar({ className, ...props }: MessageAvatarProps): ReactElement {
  return (
    <div
      data-slot="message-avatar"
      className={cn(
        'flex w-fit min-w-8 shrink-0 items-center justify-center self-end',
        // Above the footer: its line and the gap before it.
        'group-has-data-[slot=message-footer]/message:mb-7',
        className,
      )}
      {...props}
    />
  )
}

export type MessageContentProps = ComponentProps<'div'>

/** Everything that was said: bubbles, a table, a header and a footer. */
export function MessageContent({ className, ...props }: MessageContentProps): ReactElement {
  return (
    <div
      data-slot="message-content"
      className={cn('flex w-full min-w-0 flex-col gap-2.5 wrap-anywhere group-data-[align=end]/message:*:data-slot:self-end', className)}
      {...props}
    />
  )
}

const line = 'flex max-w-full min-w-0 items-center gap-2 px-4 font-body text-caption text-foreground group-has-data-[variant=ghost]/message:px-0'

export type MessageHeaderProps = ComponentProps<'div'>

/** Who wrote it, above the words. */
export function MessageHeader({ className, ...props }: MessageHeaderProps): ReactElement {
  return <div data-slot="message-header" className={cn(line, 'font-medium', className)} {...props} />
}

export type MessageFooterProps = ComponentProps<'div'>

/** When, whether it arrived, or a small action, below the words. */
export function MessageFooter({ className, ...props }: MessageFooterProps): ReactElement {
  return <div data-slot="message-footer" className={cn(line, 'font-light group-data-[align=end]/message:justify-end', className)} {...props} />
}
