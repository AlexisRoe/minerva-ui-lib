import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { type ComponentProps, type ReactElement, useRef } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { usePart } from '../lib/direction.ts'
import { descriptionClass, popupClass, TitleCheck, TitleContext, useMarkTitle } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Popover (shadcn 4.24.1). Base UI places it, moves focus in,
 * returns it on close, and closes on Escape or a click outside. Changes from shadcn:
 * - The edge is the ring of every popup (lib/overlay.tsx), and it never grows past the screen.
 * - In development, a popover without a title or an `aria-label` logs an error.
 */

/** Every prop of Base UI's `Popover.Root`, and these. */
export type PopoverProps = ComponentProps<typeof PopoverPrimitive.Root> & {
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when the popover wants to open or close. */
  onOpenChange?: ComponentProps<typeof PopoverPrimitive.Root>['onOpenChange']
  /**
   * Whether it is open at first, when the popover keeps track itself.
   * @default false
   */
  defaultOpen?: boolean | undefined
}

/**
 * Holds the parts, and whether the popover is open. Controlled with `open` and `onOpenChange`, or not.
 * @renders nothing
 */
export function Popover(props: PopoverProps): ReactElement {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type PopoverTriggerProps = ComponentProps<typeof PopoverPrimitive.Trigger>

/**
 * Opens the popover, which appears next to it. Use `render={<Button />}` to make it a Minerva button.
 * @renders `<button>`
 */
export function PopoverTrigger(props: PopoverTriggerProps): ReactElement {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type PopoverCloseProps = ComponentProps<typeof PopoverPrimitive.Close>

/**
 * Closes the popover, for a button inside it.
 * @renders `<button>`
 */
export function PopoverClose(props: PopoverCloseProps): ReactElement {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

/** Every prop of `<div>`, and where the panel appears. */
export type PopoverContentProps = ComponentProps<typeof PopoverPrimitive.Popup> & {
  /** The side of the trigger it opens on. It flips by itself when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | undefined
  /** The gap to the trigger, in pixels. */
  sideOffset?: ComponentProps<typeof PopoverPrimitive.Positioner>['sideOffset']
  /** Which edge of the trigger it lines up with, or its middle. */
  align?: 'start' | 'center' | 'end' | undefined
  /** Moves it along that side, in pixels. */
  alignOffset?: ComponentProps<typeof PopoverPrimitive.Positioner>['alignOffset']
}

/**
 * The panel, 18rem wide. Needs a `PopoverTitle` or an `aria-label`.
 * @renders portal and panel
 */
export function PopoverContent({
  className,
  children,
  side = 'bottom',
  sideOffset = 4,
  align = 'center',
  alignOffset = 0,
  ...props
}: PopoverContentProps): ReactElement {
  const title = useRef(false)
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined
  return (
    <PopoverPrimitive.Portal {...usePart()}>
      <PopoverPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50">
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={withClassName(
            cn(
              popupClass,
              'flex max-h-(--available-height) w-72 max-w-(--available-width) flex-col gap-2.5 overflow-y-auto p-2.5',
              // With nothing to focus inside, the panel itself has focus. It is no control: no ring.
              'outline-none',
            ),
            className,
          )}
          {...props}
        >
          <TitleContext value={title}>{children}</TitleContext>
          {named ? null : <TitleCheck title={title} name="Popover" doc="popover" />}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/** Every prop of `<div>`. */
export type PopoverHeaderProps = ComponentProps<'div'>

/**
 * Groups the title and the description.
 * @renders `<div>`
 */
export function PopoverHeader({ className, ...props }: PopoverHeaderProps): ReactElement {
  return <div data-slot="popover-header" className={cn('flex flex-col gap-0.5', className)} {...props} />
}

/** Every prop of `<h2>`, and `render`. */
export type PopoverTitleProps = ComponentProps<typeof PopoverPrimitive.Title>

/**
 * The popover's name, announced when it opens.
 * @renders `<h2>`
 */
export function PopoverTitle({ className, ...props }: PopoverTitleProps): ReactElement {
  useMarkTitle()
  return <PopoverPrimitive.Title data-slot="popover-title" className={withClassName('font-body text-body font-bold', className)} {...props} />
}

/** Every prop of `<p>`, and `render`. */
export type PopoverDescriptionProps = ComponentProps<typeof PopoverPrimitive.Description>

/**
 * A sentence or two about the element it belongs to.
 * @renders `<p>`
 */
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps): ReactElement {
  return <PopoverPrimitive.Description data-slot="popover-description" className={withClassName(descriptionClass, className)} {...props} />
}
