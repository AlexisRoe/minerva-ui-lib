import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from the inline code of shadcn's typography page. Changes from shadcn: the darker chip
 * fill, because `muted` cannot be seen on Paper, and long values break instead of widening the page.
 */

export type CodeProps = ComponentProps<'code'>

/** A short piece of code, a header or an address, inside a sentence. */
export function Code({ className, ...props }: CodeProps): ReactElement {
  return (
    <code
      data-slot="code"
      className={cn('wrap-anywhere rounded-sm bg-(--secondary-on-card) box-decoration-clone px-1 py-0.5 font-mono text-mono font-semibold', className)}
      {...props}
    />
  )
}
