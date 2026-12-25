import type { ReactElement, ReactNode } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { ScrollArea, type ScrollAreaProps, ScrollBar } from './scroll-area.tsx'

/*
 * shadcn has no CodeBlock; its typography page styles a plain `<pre>`. This one scrolls in a
 * ScrollArea, which takes focus only when there is something to scroll, and has its name there. The
 * mono token's line height is for one line, so several lines borrow that of `label`, which has the
 * same size.
 */

/** Every prop of `ScrollArea`, and these. The name is required, so nobody forgets it. */
export type CodeBlockProps = (
  | {
      /** What the lines are, such as "Email headers". Required, unless `aria-labelledby` names them. */
      'aria-label': string
      'aria-labelledby'?: undefined
    }
  | {
      /** The id of the text that names the lines, instead of `aria-label`. */
      'aria-labelledby': string
      'aria-label'?: undefined
    }
) & {
  /** The lines, as text. For lines from an email, put each one in an `UntrustedText`. */
  children?: ReactNode
  /**
   * Breaks long lines instead of scrolling sideways. For text that people check, where nothing may
   * be hidden at the edge.
   * @default false
   */
  wrap?: boolean | undefined
  /** Layout only, such as a height: `h-48`. */
  className?: ScrollAreaProps['className']
} & Omit<ScrollAreaProps, 'aria-label' | 'aria-labelledby' | 'children' | 'className'>

/**
 * Several lines of technical text, such as the headers of an email or a command to copy.
 * @renders `<div>` with a `<pre>`
 */
export function CodeBlock({ children, wrap = false, className, ...props }: CodeBlockProps): ReactElement {
  return (
    <ScrollArea
      data-slot="code-block"
      data-wrap={wrap || undefined}
      className={withClassName('w-full rounded-lg bg-muted text-foreground ring-1 ring-border ring-inset', className)}
      {...props}
    >
      <pre className={cn('p-4 font-mono text-mono leading-(--leading-label) font-normal', wrap ? 'whitespace-pre-wrap wrap-anywhere' : 'w-max min-w-full')}>
        <code>{children}</code>
      </pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}
