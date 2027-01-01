import { useDirection } from '@base-ui/react/direction-provider'
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { type ComponentProps, createContext, type ReactElement, use, useRef } from 'react'
import { CloseButton } from '../lib/close-button.tsx'
import { cn, withClassName } from '../lib/cn.ts'
import { usePart } from '../lib/direction.ts'
import { beforeClose, descriptionClass, TitleCheck, TitleContext, titleClass, useMarkTitle } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Drawer (shadcn 4.24.1) on Base UI's Drawer (ADR 0003). Base UI
 * traps focus, returns it on close, closes on Escape and on a swipe. Changes from shadcn:
 * - The content scrolls when it is longer than the drawer.
 * - No snap points and no stacked look for nested drawers; both need design values we don't have.
 * - It slides over 200ms, not 450ms: longer than a Dialog, because it travels further.
 * - In development, a drawer without a title logs an error (spec 6.3).
 */

/** A side of the screen, whatever the language. */
type Side = 'up' | 'right' | 'down' | 'left'
/** The side a drawer sits on, and the way a swipe closes it. `start` is where a line of text starts. */
type SwipeDirection = Side | 'start' | 'end'

const DrawerContext = createContext<{ swipeDirection: Side; showSwipeHandle: boolean }>({ swipeDirection: 'down', showSwipeHandle: false })

/** Most props of Base UI's `Drawer.Root`, and these. Snap points and `modal` are left out. */
export type DrawerProps = Omit<
  ComponentProps<typeof DrawerPrimitive.Root>,
  'swipeDirection' | 'modal' | 'snapPoints' | 'snapPoint' | 'defaultSnapPoint' | 'onSnapPointChange' | 'snapToSequentialPoints'
> & {
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when the drawer wants to open or close. */
  onOpenChange?: ComponentProps<typeof DrawerPrimitive.Root>['onOpenChange']
  /**
   * Whether it is open at first, when the drawer keeps track itself.
   * @default false
   */
  defaultOpen?: boolean | undefined
  /**
   * The side the drawer sits on, and the way a swipe closes it. `start` is the left side, and the right one in
   * a language from right to left. `end` is the other one. `left` and `right` never change.
   * @default 'down'
   */
  swipeDirection?: SwipeDirection | undefined
  /**
   * Shows a small grip on the edge that people drag, for touch users. It is decoration: people also need the X
   * or a `DrawerClose`.
   * @default false
   */
  showSwipeHandle?: boolean | undefined
}

/**
 * Holds the parts, and whether the drawer is open. Controlled with `open` and `onOpenChange`, or not.
 * @renders nothing
 */
export function Drawer({ swipeDirection = 'down', showSwipeHandle = false, ...props }: DrawerProps): ReactElement {
  const rtl = useDirection() === 'rtl'
  const side = swipeDirection === 'start' ? (rtl ? 'right' : 'left') : swipeDirection === 'end' ? (rtl ? 'left' : 'right') : swipeDirection
  return (
    <DrawerContext value={{ swipeDirection: side, showSwipeHandle }}>
      <DrawerPrimitive.Root data-slot="drawer" swipeDirection={side} {...props} />
    </DrawerContext>
  )
}

/** Every prop of `<button>`, and `render`. */
export type DrawerTriggerProps = ComponentProps<typeof DrawerPrimitive.Trigger>

/**
 * Opens the drawer. Use `render={<Button />}` to make it a Minerva button.
 * @renders `<button>`
 */
export function DrawerTrigger(props: DrawerTriggerProps): ReactElement {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type DrawerCloseProps = ComponentProps<typeof DrawerPrimitive.Close>

/**
 * Closes the drawer. Label it with a verb, and use `render={<Button variant="secondary" />}`.
 * @renders `<button>`
 */
export function DrawerClose(props: DrawerCloseProps): ReactElement {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

/** The props of Base UI's `Drawer.Portal`. */
export type DrawerPortalProps = ComponentProps<typeof DrawerPrimitive.Portal>

/** Puts its content above the page. Only for custom layouts: `DrawerContent` already includes one. */
export function DrawerPortal(props: DrawerPortalProps): ReactElement {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...usePart()} {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type DrawerOverlayProps = ComponentProps<typeof DrawerPrimitive.Backdrop>

/**
 * Dims the page behind the drawer. Only for custom layouts: `DrawerContent` already includes one.
 * @renders `<div>`
 */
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

// Real sides of the screen: `start` and `end` are one of them by now.
const sides: Record<Side, string> = {
  down: 'inset-x-0 bottom-0 max-h-[calc(100dvh-6rem)] flex-col rounded-t-xl data-starting-style:translate-y-full data-ending-style:translate-y-full',
  up: 'inset-x-0 top-0 max-h-[calc(100dvh-6rem)] flex-col-reverse rounded-b-xl data-starting-style:-translate-y-full data-ending-style:-translate-y-full',
  left: 'inset-y-0 left-0 w-3/4 max-w-sm rounded-r-xl data-starting-style:-translate-x-full data-ending-style:-translate-x-full',
  right: 'inset-y-0 right-0 w-3/4 max-w-sm rounded-l-xl data-starting-style:translate-x-full data-ending-style:translate-x-full',
}

/** Every prop of `<div>`, and these. */
export type DrawerContentProps = ComponentProps<typeof DrawerPrimitive.Popup> & {
  /**
   * Puts an X in the top corner at the end of the line, which stays there while the content scrolls. Without it, add a `DrawerClose`.
   * @default true
   */
  showCloseButton?: boolean | undefined
}

/**
 * The panel with everything the drawer shows. Needs a `DrawerTitle`. Scrolls when its content is long.
 * @renders portal, backdrop and panel
 */
export function DrawerContent({ className, children, showCloseButton = true, ...props }: DrawerContentProps): ReactElement {
  const { swipeDirection, showSwipeHandle } = use(DrawerContext)
  const rtl = useDirection() === 'rtl'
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
              'absolute flex bg-popover [--behind:var(--popover)] text-popover-foreground ring-2 ring-border outline-none',
              // Follows the finger; the slide in and out sets `translate`, so the two don't clash.
              'transform-[translate3d(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px),0)] transition-[translate,transform] duration-200 data-swiping:duration-0',
              sides[swipeDirection],
              // The grip comes first, and stands at the edge towards the page.
              !vertical && ((swipeDirection === 'left') === rtl ? 'flex-row' : 'flex-row-reverse'),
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
              <div className={cn('bg-border', vertical ? 'h-1 w-24' : 'h-24 w-1')} />
            </div>
          ) : null}
          <DrawerPrimitive.Content data-slot="drawer-body" className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-6">
            <TitleContext value={title}>{children}</TitleContext>
            {showCloseButton && (
              // Last in the order of focus, first on the screen. It sticks to the corner while the content
              // scrolls, and inside it gives the keyboard a way to scroll content without any control.
              <div className="sticky -top-2 z-10 order-first -mt-2 -me-2 -mb-4 flex h-0 shrink-0 self-end">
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

/** Every prop of `<div>`. */
export type DrawerHeaderProps = ComponentProps<'div'>

/**
 * Groups the title and the description.
 * @renders `<div>`
 */
export function DrawerHeader({ className, ...props }: DrawerHeaderProps): ReactElement {
  return <div data-slot="drawer-header" className={cn('-mx-6 flex flex-col gap-2 border-b border-border px-6 pb-6', className)} {...props} />
}

/** Every prop of `<div>`. */
export type DrawerFooterProps = ComponentProps<'div'>

/**
 * Holds the actions, at the bottom. The main action comes first.
 * @renders `<div>`
 */
export function DrawerFooter({ className, ...props }: DrawerFooterProps): ReactElement {
  return <div data-slot="drawer-footer" className={cn('-mx-6 mt-auto flex flex-col gap-2.5 border-t border-border px-6 pt-6', className)} {...props} />
}

/** Every prop of `<h2>`, and `render`. */
export type DrawerTitleProps = ComponentProps<typeof DrawerPrimitive.Title>

/**
 * The drawer's name, announced when it opens.
 * @renders `<h2>`
 */
export function DrawerTitle({ className, ...props }: DrawerTitleProps): ReactElement {
  useMarkTitle()
  return <DrawerPrimitive.Title data-slot="drawer-title" className={withClassName(cn(titleClass, beforeClose), className)} {...props} />
}

/** Every prop of `<p>`, and `render`. */
export type DrawerDescriptionProps = ComponentProps<typeof DrawerPrimitive.Description>

/**
 * What the drawer is about.
 * @renders `<p>`
 */
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps): ReactElement {
  return <DrawerPrimitive.Description data-slot="drawer-description" className={withClassName(descriptionClass, className)} {...props} />
}
