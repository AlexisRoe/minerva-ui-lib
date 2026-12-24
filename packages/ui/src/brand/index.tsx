import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { type Artwork, lockup, mark, markSmall } from './artwork.ts'

/** Up to this height the mark is drawn in its simplified form. */
const SMALL_MARK_UP_TO = 32
/** The mark is at least 16px wide, the mark with the name at least 20px high. */
const SMALLEST = { mark: 16, full: 20 } as const

/** Every prop of `<svg>` except those that would change the drawing, and these. */
export type LogoProps = Omit<ComponentProps<'svg'>, 'children' | 'dangerouslySetInnerHTML' | 'height' | 'width' | 'viewBox' | 'fill'> & {
  /**
   * `full` is the mark with the name, `mark` the mark alone.
   * @default 'full'
   */
  variant?: 'full' | 'mark' | undefined
  /**
   * What screen readers call it, such as "Minerva". Leave it out where the name stands beside it or
   * the link around it has a name: then the logo is decoration.
   */
  title?: string | undefined
  /**
   * The height in pixels. The width follows. At least 20 for `full` and 16 for `mark`. At 32 and
   * below, `mark` uses a simplified drawing.
   * @default 32
   */
  size?: number | undefined
}

/**
 * The Minerva logo, for the places where Minerva introduces itself. It never says whether an email is
 * safe, and never stands inside a reported email.
 * @renders `<svg>`
 */
export function Logo({ variant = 'full', title, size = 32, className, ...props }: LogoProps): ReactElement {
  const drawing: Artwork = variant === 'full' ? lockup : size <= SMALL_MARK_UP_TO ? markSmall : mark
  if (process.env.NODE_ENV !== 'production' && size < SMALLEST[variant]) {
    console.warn(`Logo: ${size}px is too small to read. Use at least ${SMALLEST[variant]}px for variant="${variant}" (docs/components/logo.md).`)
  }
  return (
    <svg
      data-slot="logo"
      data-variant={variant}
      {...props}
      viewBox={`0 0 ${drawing.width} ${drawing.height}`}
      width={(size * drawing.width) / drawing.height}
      height={size}
      fill="currentColor"
      focusable="false"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('shrink-0 text-foreground', className)}
    >
      {drawing.paths.map((path) => (
        <path key={path.transform} d={path.d} transform={path.transform} fillRule={path.fillRule} />
      ))}
    </svg>
  )
}
