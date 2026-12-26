import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/* The tile of a workflow step, on its own. The icon is decoration, so the tile is hidden from screen readers. */

/** Every prop of `<span>`, and these. */
export type IconTileProps = ComponentProps<'span'> & {
  /** One icon of 16px: `<ZapIcon />`. It is decoration, so the words beside it must say it too. */
  children: ReactNode
}

/**
 * A small filled tile with an icon, beside or above the title it belongs to.
 * @renders `<span>`
 */
export function IconTile({ className, ...props }: IconTileProps): ReactElement {
  return (
    <span
      data-slot="icon-tile"
      className={cn('flex size-8 shrink-0 items-center justify-center rounded-md bg-foreground text-background', className)}
      {...props}
      aria-hidden="true"
    />
  )
}
