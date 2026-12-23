import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { User } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Avatar (shadcn 4.24.1). Base UI shows the fallback until the image
 * has loaded, and keeps it if loading fails. Changes from shadcn: initials keep the full ink on a
 * darker fill, a group overlaps less, a fallback without
 * initials shows a person, and there is no status dot, because a dot tells its state by colour alone.
 */

export type AvatarProps = ComponentProps<typeof AvatarPrimitive.Root> & {
  /**
   * 24, 32 or 40px.
   * @default 'default'
   */
  size?: 'sm' | 'default' | 'lg' | undefined
}

/** A round picture of a person or a team, with initials behind it. */
export function Avatar({ className, size = 'default', ...props }: AvatarProps): ReactElement {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={withClassName(
        cn(
          'group/avatar relative flex size-8 shrink-0 rounded-pill select-none data-[size=lg]:size-10 data-[size=sm]:size-6',
          // A hairline, so that a white picture has an edge on a white card.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-pill after:ring-1 after:ring-border after:ring-inset after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

export type AvatarImageProps = ComponentProps<typeof AvatarPrimitive.Image>

/** The picture. Use `alt=""` when the name stands beside it. */
export function AvatarImage({ className, ...props }: AvatarImageProps): ReactElement {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={withClassName('aspect-square size-full rounded-pill object-cover', className)} {...props} />
}

const initials = 'flex items-center justify-center rounded-pill bg-(--secondary-on-card) font-body text-caption font-medium text-foreground'

export type AvatarFallbackProps = ComponentProps<typeof AvatarPrimitive.Fallback>

/** Shown while there is no picture: one or two initials, or a person if you give none. */
export function AvatarFallback({ className, children, ...props }: AvatarFallbackProps): ReactElement {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={withClassName(cn(initials, 'size-full group-data-[size=lg]/avatar:text-label group-data-[size=lg]/avatar:font-medium'), className)}
      {...props}
    >
      {children ?? <User aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth className="size-3/5" />}
    </AvatarPrimitive.Fallback>
  )
}

export type AvatarGroupProps = ComponentProps<'div'>

/** Several avatars that overlap, each with an edge in the colour behind the group. */
export function AvatarGroup({ className, ...props }: AvatarGroupProps): ReactElement {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        // A small overlap, so that every initial can be read. shadcn's 8px cuts them off.
        'group/avatar-group flex -space-x-1 has-data-[size=sm]:space-x-0 [--behind:var(--background)] in-data-[slot=card]:[--behind:var(--card)]',
        '*:data-[slot=avatar]:bg-(--behind) *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-(--behind)',
        className,
      )}
      {...props}
    />
  )
}

export type AvatarGroupCountProps = ComponentProps<'div'>

/** How many more there are, after the last avatar. */
export function AvatarGroupCount({ className, ...props }: AvatarGroupCountProps): ReactElement {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        initials,
        // The fill is see-through on Midnight, so the colour behind goes under it.
        'relative size-8 shrink-0 bg-(--behind) [background-image:linear-gradient(var(--secondary-on-card),var(--secondary-on-card))] ring-2 ring-(--behind)',
        'group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6',
        className,
      )}
      {...props}
    />
  )
}
