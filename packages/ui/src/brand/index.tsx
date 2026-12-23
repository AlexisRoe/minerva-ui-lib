import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { type Artwork, lockup, mark, markSmall } from './artwork.ts'

/** Up to this height the mark is drawn in its simplified form (DESIGN.md, Logo). */
const SMALL_MARK_UP_TO = 32
/** DESIGN.md, Logo: the mark is at least 16px wide, the mark with the name at least 20px high. */
const SMALLEST = { mark: 16, full: 20 } as const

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
   * The height in pixels. The width follows. At 32 and below, `mark` uses the simplified drawing.
   * @default 32
   */
  size?: number | undefined
}

/**
 * The Minerva logo, in the colour of the text around it: Ink on Paper, white on Midnight. It never
 * says whether an email is safe, and never stands inside a reported email (DESIGN.md, Logo).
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
