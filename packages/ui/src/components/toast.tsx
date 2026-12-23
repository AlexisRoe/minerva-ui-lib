import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { X } from 'lucide-react'
import { type ComponentProps, type ReactElement, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'
import { descriptionClass, popupClass } from '../lib/overlay.tsx'
import { Button } from './button.tsx'

/*
 * Adapted from shadcn's base-nova Toast (shadcn 4.24.1) on Base UI's Toast (ADR 0003). Base UI
 * announces toasts, pauses their timers on hover and focus, and moves focus to them on F6. Changes
 * from shadcn:
 * - A toast with an action stays until it is dismissed (spec 6.3), whatever `timeout` says.
 * - Toasts stand in a list, not in a stack that opens on hover, so all of them can be read.
 * - No icons or colours by type: the words carry the state.
 * - The close button is never hidden from screen readers.
 */

/** Shows toasts from anywhere: `toast.add({ title: 'Email released' })`. Needs a Toaster. */
export const toast: ReturnType<typeof ToastPrimitive.createToastManager> = ToastPrimitive.createToastManager()
/** A separate queue, for a Toaster with its own `toastManager`. */
export const createToastManager: typeof ToastPrimitive.createToastManager = ToastPrimitive.createToastManager
/** The toasts of the surrounding ToastProvider or Toaster, and the methods to change them. */
export const useToastManager: typeof ToastPrimitive.useToastManager = ToastPrimitive.useToastManager

export type ToastProviderProps = ComponentProps<typeof ToastPrimitive.Provider>

/** Holds the queue. `Toaster` includes one. */
export function ToastProvider(props: ToastProviderProps): ReactElement {
  return <ToastPrimitive.Provider {...props} />
}

export type ToastPortalProps = ComponentProps<typeof ToastPrimitive.Portal>

/** Renders the toasts into document.body. `Toaster` includes one. */
export function ToastPortal(props: ToastPortalProps): ReactElement {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

export type ToastViewportProps = ComponentProps<typeof ToastPrimitive.Viewport>

/** The corner the toasts appear in: across the bottom on phones, bottom right from 640px. */
export function ToastViewport({ className, ...props }: ToastViewportProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      aria-label={t('toast.region')}
      className={withClassName('pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col-reverse gap-2.5 outline-none sm:left-auto sm:w-96', className)}
      {...props}
    />
  )
}

export type ToastProps = ComponentProps<typeof ToastPrimitive.Root>

/** One toast. Can be swiped away to the right or down. */
export function Toast({ className, toast: item, ...props }: ToastProps): ReactElement {
  const { update } = useToastManager()
  const mustStay = item.actionProps !== undefined && item.timeout !== 0
  useEffect(() => {
    if (mustStay) update(item.id, { timeout: 0 })
  }, [mustStay, update, item.id])
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      toast={item}
      className={withClassName(
        cn(
          popupClass,
          'pointer-events-auto w-full select-none data-limited:hidden',
          // Follows the finger while it is swiped, then fades.
          'transform-[translate(var(--toast-swipe-movement-x,0px),var(--toast-swipe-movement-y,0px))] transition-[opacity,scale,transform] data-swiping:transition-none',
          // The night focus ring is a box shadow, which the card shadow would replace.
          'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
        ),
        className,
      )}
      {...props}
    />
  )
}

export type ToastContentProps = ComponentProps<typeof ToastPrimitive.Content>

/** The row inside a toast: text, action and close button. */
export function ToastContent({ className, ...props }: ToastContentProps): ReactElement {
  return <ToastPrimitive.Content data-slot="toast-content" className={withClassName('flex items-center gap-2.5 p-4', className)} {...props} />
}

export type ToastTitleProps = ComponentProps<typeof ToastPrimitive.Title>

/** What happened, in a few words. Shows the toast's `title`. */
export function ToastTitle({ className, ...props }: ToastTitleProps): ReactElement {
  return <ToastPrimitive.Title data-slot="toast-title" className={withClassName('font-body text-body font-medium', className)} {...props} />
}

export type ToastDescriptionProps = ComponentProps<typeof ToastPrimitive.Description>

/** One more sentence. Shows the toast's `description`. */
export function ToastDescription({ className, ...props }: ToastDescriptionProps): ReactElement {
  return <ToastPrimitive.Description data-slot="toast-description" className={withClassName(descriptionClass, className)} {...props} />
}

export type ToastActionProps = ComponentProps<typeof ToastPrimitive.Action>

/** The toast's action, such as Undo. Renders nothing for a toast without `actionProps`. */
export function ToastAction({ className, ...props }: ToastActionProps): ReactElement {
  return <ToastPrimitive.Action render={<Button variant="secondary" />} data-slot="toast-action" className={withClassName('shrink-0', className)} {...props} />
}

export type ToastCloseProps = ComponentProps<typeof ToastPrimitive.Close>

/** Dismisses the toast. */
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
      {children ?? <X aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />}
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

export type ToasterProps = ToastProviderProps

/** Shows the toasts. Put one at the root of the app; `toast.add` then works everywhere. */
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
