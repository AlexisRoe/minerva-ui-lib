import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Heading; its typography page styles plain elements. The level is for the outline of
 * the page, the size for the eye, so they are set apart. The display face stops at 20px: `lead`, the
 * 18px card heading, is the bold of the text face. The two website sizes are in capitals (ADR 0043).
 */

/** The place of a heading in the outline of the page, as in `<h1>` to `<h6>`. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
/** How big a heading looks, whatever its level. */
export type HeadingSize = 'display' | 'display-alt' | 'h2' | 'h3' | 'quote' | 'title' | 'lead'

const sizes: Record<HeadingSize, string> = {
  display: 'font-display text-display font-black uppercase',
  'display-alt': 'font-display text-display-alt font-black uppercase',
  h2: 'font-display text-h2 font-black',
  h3: 'font-display text-h3 font-black',
  quote: 'font-display text-quote font-black',
  title: 'font-display text-title font-black',
  lead: 'font-body text-lead font-bold',
}

/* The breakpoints are the ones the website layout changes at. Nothing goes below `h3`: the smaller sizes fit a phone as they are. */
const stepsDown: Partial<Record<HeadingSize, string>> = {
  display: 'max-md:text-h2 max-sm:text-h3',
  'display-alt': 'max-md:text-h2 max-sm:text-h3',
  h2: 'max-sm:text-h3',
}

const sizeOfLevel: Record<HeadingLevel, HeadingSize> = { 1: 'h2', 2: 'h3', 3: 'title', 4: 'lead', 5: 'lead', 6: 'lead' }

/** Every prop of a heading element, and these. */
export type HeadingProps = ComponentProps<'h2'> & {
  /** Where it stands in the outline of the page: `1` is `<h1>`, `6` is `<h6>`. Never skip a level. */
  level: HeadingLevel
  /**
   * How big it looks. Set it when the level fits the outline but not the look, such as `h3` for the
   * title of an application page.
   * @default follows the level
   */
  size?: HeadingSize | undefined
  /**
   * Makes `display`, `display-alt` and `h2` smaller where the screen is narrow, down to `h3` on a phone. For the headlines of a
   * website. The other sizes stay as they are.
   * @default false
   */
  stepDown?: boolean | undefined
}

/**
 * The heading of a page or of a part of it. Choose the level for the outline, and the size for the
 * look.
 * @renders `<h1>` to `<h6>`
 */
export function Heading({ className, level, size = sizeOfLevel[level], stepDown = false, ...props }: HeadingProps): ReactElement {
  const Level = `h${level}` as const
  return (
    <Level
      data-slot="heading"
      data-size={size}
      className={cn('wrap-break-word text-foreground', sizes[size], stepDown && stepsDown[size], className)}
      {...props}
    />
  )
}
