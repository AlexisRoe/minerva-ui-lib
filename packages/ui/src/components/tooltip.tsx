import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { usePart } from '../lib/direction.ts'

/*
 * Adapted from shadcn's base-nova Tooltip (shadcn 4.24.1). Base UI opens it on hover and keyboard
 * focus, keeps it open while the pointer is on it, and closes it on Escape. It does not open on
 * touch and is not announced, so it never holds essential information (spec 6.3). Changes from
 * shadcn: it fades and zooms like the other popups, without the slide.
 */

/** Every prop of Base UI's `Tooltip.Provider`, and these. */
export type TooltipProviderProps = ComponentProps<typeof TooltipPrimitive.Provider> & {
  /** How long the pointer rests on a trigger before its tooltip opens, in milliseconds, for all tooltips inside. */
  delay?: number | undefined
}

/**
 * Optional. Shares one delay between the tooltips inside, so moving along a toolbar shows each name at once.
 * @renders nothing
 */
export function TooltipProvider({ delay = 0, ...props }: TooltipProviderProps): ReactElement {
  return <TooltipPrimitive.Provider delay={delay} {...props} />
}

/** Every prop of Base UI's `Tooltip.Root`, and these. */
export type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root> & {
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when the tooltip wants to open or close. */
  onOpenChange?: ComponentProps<typeof TooltipPrimitive.Root>['onOpenChange']
  /**
   * Keeps the tooltip closed.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * Holds one trigger and its tooltip, and whether it is open.
 * @renders nothing
 */
export function Tooltip(props: TooltipProps): ReactElement {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

/** Every prop of `<button>`, and these. */
export type TooltipTriggerProps = ComponentProps<typeof TooltipPrimitive.Trigger> & {
  /**
   * How long the pointer rests on the trigger before the tooltip opens, in milliseconds.
   * @default 600, or the `delay` of the `TooltipProvider` around it
   */
  delay?: number | undefined
}

/**
 * The control the tooltip belongs to. Needs its own name: visible text or an `aria-label`.
 * @renders `<button>`
 */
export function TooltipTrigger(props: TooltipTriggerProps): ReactElement {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

/** Every prop of `<div>`, and where the bubble appears. */
export type TooltipContentProps = ComponentProps<typeof TooltipPrimitive.Popup> & {
  /** The side of the trigger it opens on. It flips by itself when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | undefined
  /** The gap to the trigger, in pixels. */
  sideOffset?: ComponentProps<typeof TooltipPrimitive.Positioner>['sideOffset']
  /** Which edge of the trigger it lines up with, or its middle. */
  align?: 'start' | 'center' | 'end' | undefined
  /** Moves it along that side, in pixels. */
  alignOffset?: ComponentProps<typeof TooltipPrimitive.Positioner>['alignOffset']
}

/**
 * The few words it shows. At most 20rem wide.
 * @renders portal and bubble
 */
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
    <TooltipPrimitive.Portal {...usePart()}>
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
