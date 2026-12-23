import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/* DESIGN.md, Section Eyebrow Pill. A shadow and no ring; the two styles differ in fill and padding. */

export type EyebrowPillVariant = 'default' | 'sunken'

const variants: Record<EyebrowPillVariant, string> = {
  default: 'bg-card px-2 py-1',
  sunken: 'gap-1 bg-sunken px-3 py-1',
}

export type EyebrowPillProps = useRender.ComponentProps<'span'> & {
  /**
   * `default` is white. `sunken` is one step darker, for a pill on a white card.
   * @default 'default'
   */
  variant?: EyebrowPillVariant | undefined
}

/** Names a section, above its heading: Report, Respond, Understand. With `render` it is a link. */
export function EyebrowPill({ className, variant = 'default', render, ref, ...props }: EyebrowPillProps): ReactElement | null {
  const pillProps = {
    'data-slot': 'eyebrow-pill',
    'data-variant': variant,
    ...props,
    className: cn(
      'inline-flex w-fit items-center rounded-full font-body text-label font-light text-pill-foreground no-underline shadow-pill',
      'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
      variants[variant],
      className,
    ),
  }
  return useRender({ defaultTagName: 'span', render, ref, props: pillProps })
}
