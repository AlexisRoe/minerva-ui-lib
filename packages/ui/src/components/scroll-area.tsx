import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova ScrollArea (shadcn 4.24.1). Changes from shadcn:
 * - `aria-label` and `aria-labelledby` go to the part that takes focus, so it has a name there.
 * - The thumb is the muted ink, not the hairline, because it has to be found and dragged.
 */

export type ScrollAreaProps = ComponentProps<typeof ScrollAreaPrimitive.Root>

/** A box that scrolls, with the same slim scrollbar in every browser. Give it a height and a name. */
export function ScrollArea({ className, children, 'aria-label': label, 'aria-labelledby': labelledBy, ...props }: ScrollAreaProps): ReactElement {
  const name = label || labelledBy ? { role: 'group', 'aria-label': label, 'aria-labelledby': labelledBy } : {}
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={withClassName('relative', className)} {...props}>
      <ScrollAreaPrimitive.Viewport data-slot="scroll-area-viewport" className="size-full rounded-[inherit]" {...name}>
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

export type ScrollBarProps = ComponentProps<typeof ScrollAreaPrimitive.Scrollbar>

/** The vertical one is built in. For sideways scrolling, add `<ScrollBar orientation="horizontal" />` inside ScrollArea. */
export function ScrollBar({ className, orientation = 'vertical', ...props }: ScrollBarProps): ReactElement {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={withClassName(
        'flex touch-none p-0.5 select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5',
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className="relative flex-1 rounded-full bg-muted-foreground" />
    </ScrollAreaPrimitive.Scrollbar>
  )
}
