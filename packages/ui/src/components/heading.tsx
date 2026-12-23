import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Heading; its typography page styles plain elements. The level is for the outline of
 * the page, the size for the eye, so they are set apart. The display face stops at 20px: `lead`, the
 * 18px card heading, is Inter Light (DESIGN.md, "Don't set a heading in the display style below 20px").
 */

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
export type HeadingSize = 'display' | 'display-alt' | 'h2' | 'h3' | 'quote' | 'title' | 'lead'

const sizes: Record<HeadingSize, string> = {
  display: 'font-display text-display font-semibold',
  'display-alt': 'font-display text-display-alt font-semibold',
  h2: 'font-display text-h2 font-semibold',
  h3: 'font-display text-h3 font-semibold',
  quote: 'font-display text-quote font-semibold',
  title: 'font-display text-title font-semibold',
  lead: 'font-body text-lead font-light',
}

const sizeOfLevel: Record<HeadingLevel, HeadingSize> = { 1: 'h2', 2: 'h3', 3: 'title', 4: 'lead', 5: 'lead', 6: 'lead' }

export type HeadingProps = ComponentProps<'h2'> & {
  /** Where it stands in the outline of the page. Never skip a level. */
  level: HeadingLevel
  /**
   * How big it looks. By default it follows the level: 48px, 32px, 20px, then 18px.
   */
  size?: HeadingSize | undefined
}

/** A heading. Choose the level for the outline, and the size for the look. */
export function Heading({ className, level, size = sizeOfLevel[level], ...props }: HeadingProps): ReactElement {
  const Level = `h${level}` as const
  return <Level data-slot="heading" data-size={size} className={cn('wrap-break-word text-foreground', sizes[size], className)} {...props} />
}
