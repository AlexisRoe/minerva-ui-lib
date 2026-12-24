import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova ScrollArea (shadcn 4.24.1). Change from shadcn: `aria-label` and
 * `aria-labelledby` go to the part that takes focus, so it has a name there. The thumb keeps shadcn's
 * hairline colour: wheel, touch and keyboard scroll without it.
 */

/** Every prop of `<div>`, and these. */
export type ScrollAreaProps = ComponentProps<typeof ScrollAreaPrimitive.Root> & {
  /** Names the part that takes focus. Give this or `aria-labelledby`. */
  'aria-label'?: string | undefined
  /** The id of the text that names the part that takes focus. */
  'aria-labelledby'?: string | undefined
  /** Needs a height, such as `h-48`, or a width for sideways scrolling. */
  className?: ComponentProps<typeof ScrollAreaPrimitive.Root>['className']
}

/**
 * A box that scrolls when its content does not fit. Give it a size and a name.
 * @renders `<div>`
 */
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

/** Every prop of `<div>`, and these. */
export type ScrollBarProps = ComponentProps<typeof ScrollAreaPrimitive.Scrollbar> & {
  /** The way it scrolls. */
  orientation?: 'vertical' | 'horizontal' | undefined
}

/**
 * The vertical one is built in. To scroll sideways, add `<ScrollBar orientation="horizontal" />` inside
 * `ScrollArea`.
 * @renders `<div>`
 */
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
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaPrimitive.Scrollbar>
  )
}
