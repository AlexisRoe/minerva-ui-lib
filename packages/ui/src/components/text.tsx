import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/*
 * shadcn has no Text; its typography page styles plain elements. Running text is regular and
 * never bold (DESIGN.md). `name` and `data` are the two other voices, for what stands beside it.
 * `quote` is no running text but one sentence in the display
 * style, for when it heads nothing and a Heading would be wrong.
 */

/** How big running text is, or another voice: `quote` for a highlighted sentence, `name` for what something is called, `data` for its value. */
export type TextSize = 'name' | 'data' | 'quote' | 'lead' | 'body' | 'label' | 'caption'

const sizes: Record<TextSize, string> = {
  name: nameClass,
  data: 'font-mono text-mono',
  quote: 'font-display text-quote font-black',
  lead: 'text-lead',
  body: 'text-body',
  label: 'text-label',
  caption: 'text-caption',
}

/** Every prop of `<p>`, and these. */
export type TextProps = useRender.ComponentProps<'p'> & {
  /**
   * `lead` 18px, `body` 16px, `label` 14px and `caption` 12px, always at weight 400. `quote` 24px, at
   * weight 900, for one highlighted sentence. `name` is small, bold and in capitals, for what a value
   * or a group is called. Never put text from outside in it. `data` is Roboto Mono, for a value such as
   * a number, a time or an identifier.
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
    props: { 'data-slot': 'text', 'data-size': size, ...props, className: cn('wrap-break-word font-body font-normal', sizes[size], className) },
  })
}
