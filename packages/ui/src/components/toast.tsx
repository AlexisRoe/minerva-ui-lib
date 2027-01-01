import { useDirection } from '@base-ui/react/direction-provider'
import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { X } from 'lucide-react'
import { type ComponentProps, type ReactElement, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'
import { usePart } from '../lib/direction.ts'
import { descriptionClass } from '../lib/overlay.tsx'
import { Button } from './button.tsx'

/*
 * Adapted from shadcn's base-nova Toast (shadcn 4.24.1) on Base UI's Toast (ADR 0003). Base UI
 * announces toasts, pauses their timers on hover and focus, and moves focus to them on F6. Changes
 * from shadcn:
 * - A toast with an action stays until it is dismissed (spec 6.3), whatever `timeout` says.
 * - The stack moves over 200ms, not 500ms, like Drawer.
 * - No icons or colours by type: the words carry the state.
 * - The close button is never hidden from screen readers.
 */

/**
 * Shows toasts from anywhere, also outside React: `toast.add({ title: 'Email released' })`. `update`, `close`
 * and `promise` change them later. Needs a `Toaster`.
 */
export const toast: ReturnType<typeof ToastPrimitive.createToastManager> = ToastPrimitive.createToastManager()
/** Makes a separate queue, for a `Toaster` with its own `toastManager`. */
export const createToastManager: typeof ToastPrimitive.createToastManager = ToastPrimitive.createToastManager
/** The toasts of the `ToastProvider` or `Toaster` around it, and the methods to change them. For a custom layout. */
export const useToastManager: typeof ToastPrimitive.useToastManager = ToastPrimitive.useToastManager

/** The props of Base UI's `Toast.Provider`. */
export type ToastProviderProps = ComponentProps<typeof ToastPrimitive.Provider>

/**
 * Holds the queue. `Toaster` includes one.
 * @renders nothing
 */
export function ToastProvider(props: ToastProviderProps): ReactElement {
  return <ToastPrimitive.Provider {...props} />
}

/** The props of Base UI's `Toast.Portal`. */
export type ToastPortalProps = ComponentProps<typeof ToastPrimitive.Portal>

/** Puts the toasts above the page. `Toaster` includes one. */
export function ToastPortal(props: ToastPortalProps): ReactElement {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...usePart()} {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type ToastViewportProps = ComponentProps<typeof ToastPrimitive.Viewport>

/**
 * The corner the toasts appear in: across the bottom on phones, bottom right from 640px, or bottom left in a language from right to left.
 * @renders `<div>`
 */
export function ToastViewport({ className, ...props }: ToastViewportProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      aria-label={t('toast.region')}
      className={withClassName('pointer-events-none fixed inset-x-4 bottom-4 z-50 outline-none sm:start-auto sm:w-96', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and `toast`: the toast to show, from `useToastManager`. */
export type ToastProps = ComponentProps<typeof ToastPrimitive.Root>

/*
 * The stack, from shadcn. Collapsed, each older toast stands 12px higher and 10% smaller behind the
 * newest, all at the newest one's height. Hover or focus expands it: every toast at its own height,
 * 12px apart. Base UI sets the --toast-* variables.
 */
const stack = cn(
  '[--gap:0.75rem] [--peek:0.75rem] [--scale:max(0,1-var(--toast-index)*0.1)] [--height:var(--toast-frontmost-height,var(--toast-height))]',
  '[--expanded-y:calc(var(--toast-swipe-movement-y,0px)-var(--toast-offset-y)-var(--toast-index)*var(--gap))]',
  'absolute end-0 bottom-0 z-[calc(1000-var(--toast-index))] h-(--height) w-full origin-bottom',
  'transform-[translate(var(--toast-swipe-movement-x,0px),calc(var(--toast-swipe-movement-y,0px)-var(--toast-index)*var(--peek)-(1-var(--scale))*var(--height)))_scale(var(--scale))]',
  'data-expanded:h-(--toast-height) data-expanded:transform-[translate(var(--toast-swipe-movement-x,0px),var(--expanded-y))]',
  'transition-[transform,opacity,height] duration-200 data-swiping:transition-none',
  // Keeps the pointer inside while it crosses the gap between two toasts.
  "after:absolute after:top-full after:start-0 after:h-(--gap) after:w-full after:content-['']",
  // Comes in from below, and leaves the way it was swiped, or down.
  '[--below:translate(0,150%)]',
  '[--aside:translate(150%,var(--expanded-y))] [&:dir(rtl)]:[--aside:translate(-150%,var(--expanded-y))]',
  'data-limited:opacity-0 data-ending-style:opacity-0',
  'data-starting-style:transform-(--below)',
  'data-ending-style:not-data-limited:transform-(--below)',
  'data-ending-style:data-[swipe-direction=right]:transform-(--aside) data-ending-style:data-[swipe-direction=left]:transform-(--aside)',
)

/**
 * One toast. Can be swiped away down, or to the side of the screen it stands at.
 * @renders `<div>`
 */
export function Toast({ className, toast: item, ...props }: ToastProps): ReactElement {
  const { update } = useToastManager()
  const aside = useDirection() === 'rtl' ? 'left' : 'right'
  const mustStay = item.actionProps !== undefined && item.timeout !== 0
  useEffect(() => {
    if (mustStay) update(item.id, { timeout: 0 })
  }, [mustStay, update, item.id])
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      toast={item}
      swipeDirection={['down', aside]}
      className={withClassName(
        cn(
          stack,
          'pointer-events-auto rounded-lg bg-popover [--behind:var(--popover)] text-popover-foreground shadow-raised ring-1 ring-border select-none',
          // The night focus ring is a box shadow, which the card shadow would replace.
          'in-data-[ground=dark]:focus-visible:shadow-focus-ring-night',
        ),
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and `render`. */
export type ToastContentProps = ComponentProps<typeof ToastPrimitive.Content>

/**
 * The row inside a toast: text, action and close button.
 * @renders `<div>`
 */
export function ToastContent({ className, ...props }: ToastContentProps): ReactElement {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={withClassName(
        cn(
          'flex items-center gap-2.5 p-4 transition-opacity duration-120',
          // Its own height, not the toast's: Base UI measures it, and the two would resize each other.
          'data-behind:pointer-events-none data-behind:opacity-0 data-expanded:pointer-events-auto data-expanded:opacity-100',
        ),
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<h2>`, and `render`. */
export type ToastTitleProps = ComponentProps<typeof ToastPrimitive.Title>

/**
 * What happened, in a few words. Shows the toast's `title`.
 * @renders `<h2>`
 */
export function ToastTitle({ className, ...props }: ToastTitleProps): ReactElement {
  return <ToastPrimitive.Title data-slot="toast-title" className={withClassName('font-body text-body font-bold', className)} {...props} />
}

/** Every prop of `<p>`, and `render`. */
export type ToastDescriptionProps = ComponentProps<typeof ToastPrimitive.Description>

/**
 * One more sentence. Shows the toast's `description`.
 * @renders `<p>`
 */
export function ToastDescription({ className, ...props }: ToastDescriptionProps): ReactElement {
  return <ToastPrimitive.Description data-slot="toast-description" className={withClassName(descriptionClass, className)} {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type ToastActionProps = ComponentProps<typeof ToastPrimitive.Action>

/**
 * The toast's action, such as Undo. Renders nothing for a toast without `actionProps`.
 * @renders `<button>`
 */
export function ToastAction({ className, ...props }: ToastActionProps): ReactElement {
  return <ToastPrimitive.Action render={<Button variant="secondary" />} data-slot="toast-action" className={withClassName('shrink-0', className)} {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type ToastCloseProps = ComponentProps<typeof ToastPrimitive.Close>

/**
 * Dismisses the toast.
 * @renders `<button>`
 */
export function ToastClose({ className, children, ...props }: ToastCloseProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <ToastPrimitive.Close
      render={<Button variant="ghost" />}
      data-slot="toast-close"
      aria-label={children === undefined ? t('toast.close') : undefined}
      aria-hidden={undefined}
      className={withClassName('shrink-0 px-2 text-muted-foreground pointer-coarse:min-w-11', className)}
      {...props}
    >
      {children ?? <X aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />}
    </ToastPrimitive.Close>
  )
}

function ToastList(): ReactElement[] {
  const { toasts } = useToastManager()
  return toasts.map((item) => (
    <Toast key={item.id} toast={item}>
      <ToastContent>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

/** The props of Base UI's `Toast.Provider`, and these. */
export type ToasterProps = ToastProviderProps & {
  /**
   * How long a toast stays, in milliseconds. `0` keeps it until it is dismissed. A toast with an action always
   * stays.
   * @default 5000
   */
  timeout?: number | undefined
  /**
   * How many toasts can be seen at once.
   * @default 3
   */
  limit?: number | undefined
  /**
   * The queue to show, from `createToastManager`.
   * @default toast
   */
  toastManager?: ToastProviderProps['toastManager']
}

/**
 * Shows the toasts. Put one at the root of the app, and `toast.add` works everywhere.
 * @renders the toasts, in a portal
 */
export function Toaster({ children, toastManager = toast, ...props }: ToasterProps): ReactElement {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}
