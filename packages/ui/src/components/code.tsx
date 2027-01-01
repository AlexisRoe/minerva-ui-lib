import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from the inline code of shadcn's typography page. Changes from shadcn: the darker chip
 * fill, because `muted` cannot be seen on the light ground, and long values break instead of widening the page.
 */

/** Every prop of `<code>`. */
export type CodeProps = ComponentProps<'code'>

/**
 * A short technical value inside a sentence, such as the name of an email header.
 * @renders `<code>`
 */
export function Code({ className, ...props }: CodeProps): ReactElement {
  return (
    <code
      data-slot="code"
      dir="ltr"
      className={cn(
        'wrap-anywhere rounded-sm bg-(--secondary-on-card) box-decoration-clone px-1 py-0.5 font-mono tracking-normal normal-case text-mono font-normal',
        className,
      )}
      {...props}
    />
  )
}
