import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Text; its typography page styles plain elements. All sizes are Inter at 300, because
 * running text never goes to 400 or 500 (DESIGN.md).
 */

/** How big running text is. */
export type TextSize = 'lead' | 'body' | 'label' | 'caption'

const sizes: Record<TextSize, string> = {
  lead: 'text-lead',
  body: 'text-body',
  label: 'text-label',
  caption: 'text-caption',
}

/** Every prop of `<p>`, and these. */
export type TextProps = useRender.ComponentProps<'p'> & {
  /**
   * `lead` 18px, `body` 16px, `label` 14px, `caption` 12px, always at weight 300.
   * @default 'body'
   */
  size?: TextSize | undefined
  /** Renders another element, such as `<span>`. */
  render?: useRender.ComponentProps<'p'>['render']
}

/**
 * A paragraph in the design's reading style. For text from an email, use `UntrustedText` from
 * `/security`.
 * @renders `<p>`
 */
export function Text({ className, size = 'body', render, ref, ...props }: TextProps): ReactElement | null {
  return useRender({
    defaultTagName: 'p',
    render,
    ref,
    props: { 'data-slot': 'text', 'data-size': size, ...props, className: cn('wrap-break-word font-body font-light', sizes[size], className) },
  })
}
