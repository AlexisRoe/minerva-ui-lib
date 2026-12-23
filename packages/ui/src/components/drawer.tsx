import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { type ComponentProps, createContext, type ReactElement, use, useRef } from 'react'
import { CloseButton } from '../lib/close-button.tsx'
import { cn, withClassName } from '../lib/cn.ts'
import { beforeClose, descriptionClass, TitleCheck, TitleContext, titleClass, useMarkTitle } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Drawer (shadcn 4.24.1) on Base UI's Drawer (ADR 0003). Base UI
 * traps focus, returns it on close, closes on Escape and on a swipe. Changes from shadcn:
 * - The content scrolls when it is longer than the drawer.
 * - No snap points and no stacked look for nested drawers; both need design values we don't have.
 * - It slides over 200ms, not 450ms (DESIGN.md, Drawer).
 * - In development, a drawer without a title logs an error (spec 6.3).
 */

type SwipeDirection = 'up' | 'right' | 'down' | 'left'

const DrawerContext = createContext<{ swipeDirection: SwipeDirection; showSwipeHandle: boolean }>({ swipeDirection: 'down', showSwipeHandle: false })

export type DrawerProps = Omit<
  ComponentProps<typeof DrawerPrimitive.Root>,
  'modal' | 'snapPoints' | 'snapPoint' | 'defaultSnapPoint' | 'onSnapPointChange' | 'snapToSequentialPoints'
> & {
  /** Shows a small grip on the edge that people drag. It is decoration: people also need the close button or a DrawerClose. */
  showSwipeHandle?: boolean | undefined
}

/** Holds the open state. `swipeDirection` is the side it sits on and the way a swipe closes it. */
export function Drawer({ swipeDirection = 'down', showSwipeHandle = false, ...props }: DrawerProps): ReactElement {
  return (
    <DrawerContext value={{ swipeDirection, showSwipeHandle }}>
      <DrawerPrimitive.Root data-slot="drawer" swipeDirection={swipeDirection} {...props} />
    </DrawerContext>
  )
}

export type DrawerTriggerProps = ComponentProps<typeof DrawerPrimitive.Trigger>

/** Opens the drawer. Use `render={<Button variant="secondary" />}` to make it a Minerva button. */
export function DrawerTrigger(props: DrawerTriggerProps): ReactElement {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

export type DrawerCloseProps = ComponentProps<typeof DrawerPrimitive.Close>

/** Closes the drawer. Use `render={<Button variant="secondary" />}` and a verb as the label. */
export function DrawerClose(props: DrawerCloseProps): ReactElement {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

export type DrawerPortalProps = ComponentProps<typeof DrawerPrimitive.Portal>

/** Renders the overlay into document.body, where it inherits the ground from <html>. */
export function DrawerPortal(props: DrawerPortalProps): ReactElement {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

export type DrawerOverlayProps = ComponentProps<typeof DrawerPrimitive.Backdrop>

/** The backdrop. It clears as the drawer is swiped away. DrawerContent includes one. */
export function DrawerOverlay({ className, ...props }: DrawerOverlayProps): ReactElement {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      className={withClassName(
        'fixed inset-0 z-50 bg-overlay opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-200 select-none data-starting-style:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0',
        className,
      )}
      {...props}
    />
  )
}

const sides: Record<SwipeDirection, string> = {
  down: 'inset-x-0 bottom-0 max-h-[calc(100dvh-6rem)] flex-col rounded-t-xl data-starting-style:translate-y-full data-ending-style:translate-y-full',
  up: 'inset-x-0 top-0 max-h-[calc(100dvh-6rem)] flex-col-reverse rounded-b-xl data-starting-style:-translate-y-full data-ending-style:-translate-y-full',
  left: 'inset-y-0 left-0 w-3/4 max-w-sm flex-row-reverse rounded-r-xl data-starting-style:-translate-x-full data-ending-style:-translate-x-full',
  right: 'inset-y-0 right-0 w-3/4 max-w-sm flex-row rounded-l-xl data-starting-style:translate-x-full data-ending-style:translate-x-full',
}

export type DrawerContentProps = ComponentProps<typeof DrawerPrimitive.Popup> & {
  /**
   * The X in the top right corner. Without it, add a DrawerClose.
   * @default true
   */
  showCloseButton?: boolean | undefined
}

/** The panel, with its portal and backdrop. Needs a DrawerTitle. Scrolls when its content is long. */
export function DrawerContent({ className, children, showCloseButton = true, ...props }: DrawerContentProps): ReactElement {
  const { swipeDirection, showSwipeHandle } = use(DrawerContext)
  const title = useRef(false)
  const vertical = swipeDirection === 'down' || swipeDirection === 'up'
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Viewport data-slot="drawer-viewport" className="fixed inset-0 z-50 overflow-hidden">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          data-close-button={showCloseButton ? '' : undefined}
          className={withClassName(
            cn(
              // Focus starts on the panel itself, so long content isn't scrolled to its first button.
              // The panel is no control, so it shows no ring; everything inside keeps its own.
              'absolute flex bg-popover text-popover-foreground shadow-card outline-none',
              // Follows the finger; the slide in and out sets `translate`, so the two don't clash.
              'transform-[translate3d(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px),0)] transition-[translate,transform] duration-200 data-swiping:duration-0',
              // Secondary buttons on a white card take the darker fill (DESIGN.md, Secondary Button).
              '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
              sides[swipeDirection],
            ),
            className,
          )}
          {...props}
        >
          {showSwipeHandle ? (
            <div
              aria-hidden="true"
              data-slot="drawer-swipe-handle"
              className={cn('flex shrink-0 cursor-grab items-center justify-center', vertical ? 'h-6' : 'w-6')}
            >
              <div className={cn('rounded-full bg-border', vertical ? 'h-1 w-24' : 'h-24 w-1')} />
            </div>
          ) : null}
          <DrawerPrimitive.Content data-slot="drawer-body" className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-6">
            <TitleContext value={title}>{children}</TitleContext>
            {showCloseButton && (
              // Last in the order of focus, first on the screen. It sticks to the corner while the content
              // scrolls, and inside it gives the keyboard a way to scroll content without any control.
              <div className="sticky -top-2 z-10 order-first -mt-2 -mr-2 -mb-4 flex h-0 shrink-0 self-end">
                <DrawerPrimitive.Close data-slot="drawer-close-button" render={<CloseButton />} className="bg-popover" />
              </div>
            )}
          </DrawerPrimitive.Content>
          <TitleCheck title={title} name="Drawer" doc="drawer" />
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

export type DrawerHeaderProps = ComponentProps<'div'>

/** Groups the title and description. */
export function DrawerHeader({ className, ...props }: DrawerHeaderProps): ReactElement {
  return <div data-slot="drawer-header" className={cn('flex flex-col gap-2', className)} {...props} />
}

export type DrawerFooterProps = ComponentProps<'div'>

/** Holds the actions, at the bottom of the drawer. The main action comes first. */
export function DrawerFooter({ className, ...props }: DrawerFooterProps): ReactElement {
  return <div data-slot="drawer-footer" className={cn('mt-auto flex flex-col gap-2.5', className)} {...props} />
}

export type DrawerTitleProps = ComponentProps<typeof DrawerPrimitive.Title>

/** The drawer's name, announced when it opens. */
export function DrawerTitle({ className, ...props }: DrawerTitleProps): ReactElement {
  useMarkTitle()
  return <DrawerPrimitive.Title data-slot="drawer-title" className={withClassName(cn(titleClass, beforeClose), className)} {...props} />
}

export type DrawerDescriptionProps = ComponentProps<typeof DrawerPrimitive.Description>

/** What the drawer is about. */
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps): ReactElement {
  return <DrawerPrimitive.Description data-slot="drawer-description" className={withClassName(descriptionClass, className)} {...props} />
}
