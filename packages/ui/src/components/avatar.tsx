import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { User } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Avatar (shadcn 4.24.1). Base UI shows the fallback until the image
 * has loaded, and keeps it if loading fails. Changes from shadcn: initials keep the full ink on a
 * darker fill, a group overlaps less, so the initials can be read, a fallback without
 * initials shows a person, and there is no status dot, because a dot tells its state by colour alone.
 */

/** Every prop of `<span>`, and these. */
export type AvatarProps = ComponentProps<typeof AvatarPrimitive.Root> & {
  /**
   * How big it is: `sm` 24px, `default` 32px or `lg` 40px.
   * @default 'default'
   */
  size?: 'sm' | 'default' | 'lg' | undefined
}

/**
 * A small round picture of a colleague or a team, with initials behind it.
 * @renders `<span>`
 */
export function Avatar({ className, size = 'default', ...props }: AvatarProps): ReactElement {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={withClassName(
        cn(
          'group/avatar relative flex size-8 shrink-0 rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6',
          // A hairline, so that a white picture has an edge on a white card.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:ring-1 after:ring-border after:ring-inset after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<img>`, and those of Base UI's `Avatar.Image`. */
export type AvatarImageProps = ComponentProps<typeof AvatarPrimitive.Image>

/**
 * A photo, cropped to the circle. Shown once it has loaded. Use `alt=""` when the name stands
 * beside it.
 * @renders `<img>`
 */
export function AvatarImage({ className, ...props }: AvatarImageProps): ReactElement {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={withClassName('aspect-square size-full rounded-full object-cover', className)} {...props} />
}

const initials = 'flex items-center justify-center rounded-full bg-(--secondary-on-card) font-body text-caption font-medium text-foreground'

/** Every prop of `<span>`, and those of Base UI's `Avatar.Fallback`. */
export type AvatarFallbackProps = ComponentProps<typeof AvatarPrimitive.Fallback>

/**
 * One or two initials, shown until there is a picture, and when loading fails. Without children it
 * shows a person.
 * @renders `<span>`
 */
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

/** Every prop of `<div>`. */
export type AvatarGroupProps = ComponentProps<'div'>

/**
 * Several avatars that overlap, for the people who belong to one thing.
 * @renders `<div>`
 */
export function AvatarGroup({ className, ...props }: AvatarGroupProps): ReactElement {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        // A small overlap, so that every initial can be read. shadcn's 8px cuts them off.
        'group/avatar-group flex -space-x-1 has-data-[size=sm]:space-x-0',
        '*:data-[slot=avatar]:bg-(--behind) *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-(--behind)',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type AvatarGroupCountProps = ComponentProps<'div'>

/**
 * How many more there are, such as "+3", after the last avatar.
 * @renders `<div>`
 */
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
