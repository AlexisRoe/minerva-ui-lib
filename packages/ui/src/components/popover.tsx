import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { type ComponentProps, type ReactElement, useRef } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { descriptionClass, popupClass, TitleCheck, TitleContext, useMarkTitle } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Popover (shadcn 4.24.1). Base UI places it, moves focus in,
 * returns it on close, and closes on Escape or a click outside. Changes from shadcn:
 * - The edge is the hairline ring of every popup (lib/overlay.tsx), and it never grows past the screen.
 * - In development, a popover without a title or an `aria-label` logs an error.
 */

export type PopoverProps = ComponentProps<typeof PopoverPrimitive.Root>

/** Holds the open state. Controlled with `open` and `onOpenChange`, or uncontrolled. */
export function Popover(props: PopoverProps): ReactElement {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

export type PopoverTriggerProps = ComponentProps<typeof PopoverPrimitive.Trigger>

/** Opens the popover, which is placed next to it. Use `render={<Button variant="secondary" />}`. */
export function PopoverTrigger(props: PopoverTriggerProps): ReactElement {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

export type PopoverCloseProps = ComponentProps<typeof PopoverPrimitive.Close>

/** Closes the popover, for a button inside it. */
export function PopoverClose(props: PopoverCloseProps): ReactElement {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

export type PopoverContentProps = ComponentProps<typeof PopoverPrimitive.Popup> &
  Pick<ComponentProps<typeof PopoverPrimitive.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset'>

/** The panel, with its portal. Name it with a PopoverTitle or an `aria-label`. */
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
    <PopoverPrimitive.Portal>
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

export type PopoverHeaderProps = ComponentProps<'div'>

/** Groups the title and description. */
export function PopoverHeader({ className, ...props }: PopoverHeaderProps): ReactElement {
  return <div data-slot="popover-header" className={cn('flex flex-col gap-0.5', className)} {...props} />
}

export type PopoverTitleProps = ComponentProps<typeof PopoverPrimitive.Title>

/** The popover's name, announced when it opens. */
export function PopoverTitle({ className, ...props }: PopoverTitleProps): ReactElement {
  useMarkTitle()
  return <PopoverPrimitive.Title data-slot="popover-title" className={withClassName('font-body text-body font-medium', className)} {...props} />
}

export type PopoverDescriptionProps = ComponentProps<typeof PopoverPrimitive.Description>

/** A sentence or two about the element it belongs to. */
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps): ReactElement {
  return <PopoverPrimitive.Description data-slot="popover-description" className={withClassName(descriptionClass, className)} {...props} />
}
