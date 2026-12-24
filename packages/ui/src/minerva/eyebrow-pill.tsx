import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/* A shadow and no ring; the two styles differ in fill and padding. */

/** What the pill stands on: `default` on the ground of the page, `sunken` on a white card. */
export type EyebrowPillVariant = 'default' | 'sunken'

const variants: Record<EyebrowPillVariant, string> = {
  default: 'bg-card px-2 py-1',
  sunken: 'gap-1 bg-sunken px-3 py-1',
}

/** Every prop of `<span>`, and these. */
export type EyebrowPillProps = useRender.ComponentProps<'span'> & {
  /**
   * `default` is white. `sunken` is one step darker, for a pill on a white card.
   * @default 'default'
   */
  variant?: EyebrowPillVariant | undefined
  /** Renders another element, such as a `Link`. */
  render?: useRender.ComponentProps<'span'>['render']
}

/**
 * Names a section, above its heading: Report, Respond, Understand. With `render` it is a link.
 * @renders `<span>`
 */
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
