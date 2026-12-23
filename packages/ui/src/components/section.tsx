import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Section. The three heights are DESIGN.md's section paddings.
 */

export type SectionSize = 'sm' | 'md' | 'lg'

const sizes: Record<SectionSize, string> = {
  sm: 'py-(--section-sm)',
  md: 'py-(--section-md)',
  lg: 'py-(--section-lg)',
}

export type SectionProps = ComponentProps<'section'> & {
  /**
   * The space above and below: `lg` 96px, `md` 80px, `sm` 48px, only in the Inspect view.
   * @default 'lg'
   */
  size?: SectionSize | undefined
}

/** A band of a page, edge to edge, with the design's vertical rhythm. Put a Container inside. */
export function Section({ className, size = 'lg', ...props }: SectionProps): ReactElement {
  return <section data-slot="section" data-size={size} className={cn(sizes[size], className)} {...props} />
}
