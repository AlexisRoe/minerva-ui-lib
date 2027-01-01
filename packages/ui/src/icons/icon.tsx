import type { LucideIcon, LucideProps } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { turned } from '../lib/direction.ts'

/* Internal to /icons: one size scale and one stroke for every icon (spec 6.5). */

/** Every prop of `<svg>` except those that would change its size, stroke or name, and these. */
export type IconProps = Omit<LucideProps, 'size' | 'width' | 'height' | 'strokeWidth' | 'absoluteStrokeWidth' | 'children' | 'aria-label' | 'aria-hidden'> & {
  /**
   * The height and width in pixels. The stroke is 2px at both sizes.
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
  along = false,
  className,
  ...props
}: IconProps & {
  /** The Lucide icon to draw. */
  drawing: LucideIcon
  /** Whether it points along the line of text, as back and next do. It then turns in a language from right to left. */
  along?: boolean
}): ReactElement {
  return (
    <Drawing
      data-slot="icon"
      {...props}
      size={size}
      strokeWidth={2}
      absoluteStrokeWidth
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      // The size is a class too, because buttons and menus size an icon without one.
      className={cn('shrink-0', size === 20 ? 'size-5' : 'size-4', along && turned, className)}
    />
  )
}
