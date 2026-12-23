import type { LucideIcon, LucideProps } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/* Internal to /icons: one size scale and one stroke for every icon (spec 6.5). */

export type IconProps = Omit<LucideProps, 'size' | 'width' | 'height' | 'strokeWidth' | 'absoluteStrokeWidth' | 'children' | 'aria-label' | 'aria-hidden'> & {
  /**
   * 16 or 20px. The stroke stays 1.5px.
   * @default 16
   */
  size?: 16 | 20 | undefined
  /** What the icon means, for screen readers. Leave it out where words beside it say the same: then it is decoration. */
  label?: string | undefined
}

export function Icon({ drawing: Drawing, size = 16, label, className, ...props }: IconProps & { drawing: LucideIcon }): ReactElement {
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
