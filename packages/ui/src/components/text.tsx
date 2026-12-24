import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Text; its typography page styles plain elements. Running text is Inter at 300 and
 * never goes to 400 or 500 (DESIGN.md). `quote` is no running text but one sentence in the display
 * style, for when it heads nothing and a Heading would be wrong.
 */

/** How big the text is, and `quote` for a highlighted sentence. */
export type TextSize = 'quote' | 'lead' | 'body' | 'label' | 'caption'

const sizes: Record<TextSize, string> = {
  quote: 'font-display text-quote font-semibold',
  lead: 'text-lead',
  body: 'text-body',
  label: 'text-label',
  caption: 'text-caption',
}

/** Every prop of `<p>`, and these. */
export type TextProps = useRender.ComponentProps<'p'> & {
  /**
   * `lead` 18px, `body` 16px, `label` 14px and `caption` 12px, always at weight 300. `quote` 24px, at
   * weight 600, for one highlighted sentence.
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
