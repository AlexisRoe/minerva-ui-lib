import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Tooltip (shadcn 4.24.1). Base UI opens it on hover and keyboard
 * focus, keeps it open while the pointer is on it, and closes it on Escape. It does not open on
 * touch and is not announced, so it never holds essential information (spec 6.3). Changes from
 * shadcn: it fades and zooms like the other popups, without the slide.
 */

export type TooltipProviderProps = ComponentProps<typeof TooltipPrimitive.Provider>

/** Shares one delay between the tooltips inside, so moving along a toolbar shows them at once. */
export function TooltipProvider({ delay = 0, ...props }: TooltipProviderProps): ReactElement {
  return <TooltipPrimitive.Provider delay={delay} {...props} />
}

export type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root>

/** Holds the open state of one tooltip. */
export function Tooltip(props: TooltipProps): ReactElement {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

export type TooltipTriggerProps = ComponentProps<typeof TooltipPrimitive.Trigger>

/** The control the tooltip belongs to. It needs its own name: visible text or an `aria-label`. */
export function TooltipTrigger(props: TooltipTriggerProps): ReactElement {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

export type TooltipContentProps = ComponentProps<typeof TooltipPrimitive.Popup> &
  Pick<ComponentProps<typeof TooltipPrimitive.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset'>

/** A few words, Ink on Paper and white on Midnight, with a small arrow. */
export function TooltipContent({
  className,
  children,
  side = 'top',
  sideOffset = 8,
  align = 'center',
  alignOffset = 0,
  ...props
}: TooltipContentProps): ReactElement {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50">
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={withClassName(
            cn(
              'w-fit max-w-xs origin-(--transform-origin) rounded-md bg-foreground px-3 py-1.5 font-body text-caption text-background',
              'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0',
              // The next tooltip in a group replaces the last one without a fade.
              'data-instant:transition-none',
            ),
            className,
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow
            className={cn(
              'size-2 rotate-45 bg-foreground',
              'data-[side=top]:-bottom-1 data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1',
              'data-[side=inline-start]:-end-1 data-[side=inline-end]:-start-1',
            )}
          />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
