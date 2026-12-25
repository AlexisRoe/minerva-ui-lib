import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/* Never a verdict, never a call to action (ADR 0022). */

/** Every prop of `<span>`. */
export type InfoFlagProps = ComponentProps<'span'>

/**
 * A small editorial note, such as "New lesson". Never a verdict, never a call to action.
 * @renders `<span>`
 */
export function InfoFlag({ className, ...props }: InfoFlagProps): ReactElement {
  return (
    <span
      data-slot="info-flag"
      className={cn(
        'inline-flex w-fit shrink-0 items-center rounded-sm bg-info-flag px-2 py-0.5 font-body text-caption font-bold tracking-wide whitespace-nowrap uppercase text-info-flag-foreground',
        className,
      )}
      {...props}
    />
  )
}
