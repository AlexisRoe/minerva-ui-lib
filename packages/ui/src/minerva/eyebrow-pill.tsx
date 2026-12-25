import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/* The name is from the first design, a white pill. Now it is bold capitals after a small square, or inside an edge (ADR 0043). */

/** What the name stands on: `default` on the ground of the page, `sunken` in a card. */
export type EyebrowPillVariant = 'default' | 'sunken'

const variants: Record<EyebrowPillVariant, string> = {
  default: "gap-2 before:size-2 before:shrink-0 before:bg-current before:content-['']",
  sunken: 'gap-1 px-2 py-0.5 ring-1 ring-border ring-inset',
}

/** Every prop of `<span>`, and these. */
export type EyebrowPillProps = useRender.ComponentProps<'span'> & {
  /**
   * `default` starts with a small square. `sunken` has an edge instead, for a name inside a card.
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
      nameClass,
      'inline-flex w-fit items-center text-pill-foreground no-underline',
      'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
      variants[variant],
      className,
    ),
  }
  return useRender({ defaultTagName: 'span', render, ref, props: pillProps })
}
