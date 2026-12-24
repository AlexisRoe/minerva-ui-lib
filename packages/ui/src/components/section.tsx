import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Section. The three heights are the section spacing tokens.
 */

/** How much space a band has above and below. */
export type SectionSize = 'sm' | 'md' | 'lg'

const sizes: Record<SectionSize, string> = {
  sm: 'py-(--section-sm)',
  md: 'py-(--section-md)',
  lg: 'py-(--section-lg)',
}

/** Every prop of `<section>`, and these. */
export type SectionProps = ComponentProps<'section'> & {
  /**
   * The space above and below: `lg` 96px, `md` 80px where two bands belong together, and `sm`
   * 48px, which is for the Inspect view only.
   * @default 'lg'
   */
  size?: SectionSize | undefined
}

/**
 * A band of a page, from edge to edge, with the design's space above and below. Put a `Container`
 * inside.
 * @renders `<section>`
 */
export function Section({ className, size = 'lg', ...props }: SectionProps): ReactElement {
  return <section data-slot="section" data-size={size} className={cn(sizes[size], className)} {...props} />
}
