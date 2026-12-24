import type { LucideIcon, LucideProps } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/* Internal to /icons: one size scale and one stroke for every icon (spec 6.5). */

/** Every prop of `<svg>` except those that would change its size, stroke or name, and these. */
export type IconProps = Omit<LucideProps, 'size' | 'width' | 'height' | 'strokeWidth' | 'absoluteStrokeWidth' | 'children' | 'aria-label' | 'aria-hidden'> & {
  /**
   * The height and width in pixels. The stroke is 1.5px at both sizes.
   * @default 16
   */
  size?: 16 | 20 | undefined
  /** What the icon means, for screen readers. Leave it out where words beside it say the same: without it the icon is decoration. */
  label?: string | undefined
}

/**
 * Draws every icon of the library, so that all have the same sizes and stroke.
 * @renders `<svg>`
 */
export function Icon({
  drawing: Drawing,
  size = 16,
  label,
  className,
  ...props
}: IconProps & {
  /** The Lucide icon to draw. */
  drawing: LucideIcon
}): ReactElement {
  return (
    <Drawing
      data-slot="icon"
      {...props}
      size={size}
      strokeWidth={1.5}
      absoluteStrokeWidth
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      // The size is a class too, because buttons and menus size an icon without one.
      className={cn('shrink-0', size === 20 ? 'size-5' : 'size-4', className)}
    />
  )
}
