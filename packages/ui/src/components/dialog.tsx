import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { type ComponentProps, createContext, type ReactElement, type RefObject, use, useCallback, useEffect, useRef } from 'react'
import { CloseButton } from '../lib/close-button.tsx'
import { cn, withClassName } from '../lib/cn.ts'
import {
  backdropClass,
  beforeClose,
  closeClass,
  descriptionClass,
  footerClass,
  headerClass,
  panelClass,
  TitleCheck,
  TitleContext,
  titleClass,
  useMarkTitle,
} from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Dialog (shadcn 4.24.1). Base UI traps focus, returns it on
 * close, closes on Escape and links the title and description. Changes from shadcn:
 * - `variant="alert"` takes the place of shadcn's AlertDialog: a question that needs an answer. It is
 *   an `alertdialog`, a click outside does not close it, there is no close button in the corner, and
 *   focus starts on the first DialogClose: the least harmful action (spec 6.3).
 * - Opening and closing fade over 120ms, and the panel zooms from 95%; the base layer turns this
 *   off under reduced motion.
 * - In development, a dialog without a title logs an error (spec 6.3).
 */

export type DialogVariant = 'default' | 'alert'

const VariantContext = createContext<DialogVariant>('default')

export type DialogProps = ComponentProps<typeof DialogPrimitive.Root> & {
  /**
   * `alert` asks before something that cannot be undone. It needs an answer: a click outside does
   * not close it, and focus starts on the harmless way out.
   * @default 'default'
   */
  variant?: DialogVariant | undefined
}

/** Holds the dialog's open state. Controlled with `open` and `onOpenChange`, or uncontrolled. */
export function Dialog({ variant = 'default', modal, disablePointerDismissal, ...props }: DialogProps): ReactElement {
  return (
    <VariantContext value={variant}>
      {variant === 'alert' ? (
        // The same root, with the role and the closing of an alert. Only the type of its handle differs.
        <AlertDialogPrimitive.Root {...(props as ComponentProps<typeof AlertDialogPrimitive.Root>)} />
      ) : (
        <DialogPrimitive.Root modal={modal} disablePointerDismissal={disablePointerDismissal} {...props} />
      )}
    </VariantContext>
  )
}

export type DialogTriggerProps = ComponentProps<typeof DialogPrimitive.Trigger>

/** Opens the dialog. Use `render={<Button />}` to make it a Minerva button. */
export function DialogTrigger(props: DialogTriggerProps): ReactElement {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

export type DialogCloseProps = ComponentProps<typeof DialogPrimitive.Close>

/** Closes the dialog. Use `render={<Button variant="secondary" />}` and a verb as the label. In an alert it is the way out: "Keep email". */
export function DialogClose(props: DialogCloseProps): ReactElement {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

export type DialogPortalProps = ComponentProps<typeof DialogPrimitive.Portal>

/** Renders the overlay into document.body, where it inherits the ground from <html>. */
export function DialogPortal(props: DialogPortalProps): ReactElement {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

export type DialogOverlayProps = ComponentProps<typeof DialogPrimitive.Backdrop>

/** The backdrop: Veil on Paper, 60% black on Midnight (spec 5.3). DialogContent includes one. */
export function DialogOverlay({ className, ...props }: DialogOverlayProps): ReactElement {
  return <DialogPrimitive.Backdrop data-slot="dialog-overlay" className={withClassName(backdropClass, className)} {...props} />
}

const findWayOut = (popup: HTMLElement | null) => popup?.querySelector<HTMLElement>('[data-slot="dialog-close"]')

function WayOutCheck({ popup }: { popup: RefObject<HTMLElement | null> }): null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !findWayOut(popup.current)) {
      console.error(
        'This Dialog with variant="alert" has no DialogClose. Focus starts on the least harmful action, so add <DialogClose>. See docs/components/dialog.md.',
      )
    }
  }, [popup])
  return null
}

export type DialogContentProps = ComponentProps<typeof DialogPrimitive.Popup> & {
  /** The X in the top right corner. By default it is there, except with `variant="alert"`. */
  showCloseButton?: boolean | undefined
}

/**
 * The dialog panel, with its portal and backdrop. Needs a DialogTitle. A white card on Paper and
 * Night Card on Midnight, 16px radius, the card shadow and 24px padding (DESIGN.md).
 */
export function DialogContent({ className, children, showCloseButton, ref, ...props }: DialogContentProps): ReactElement {
  const alert = use(VariantContext) === 'alert'
  const close = showCloseButton ?? !alert
  const title = useRef(false)
  const popup = useRef<HTMLDivElement | null>(null)
  const setPopup = useCallback(
    (node: HTMLDivElement | null) => {
      popup.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
    },
    [ref],
  )
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-close-button={close ? '' : undefined}
        className={withClassName(panelClass, className)}
        initialFocus={alert ? () => findWayOut(popup.current) ?? true : undefined}
        ref={setPopup}
        {...props}
      >
        <TitleContext value={title}>{children}</TitleContext>
        <TitleCheck title={title} name="Dialog" doc="dialog" />
        {alert && <WayOutCheck popup={popup} />}
        {close && <DialogPrimitive.Close data-slot="dialog-close-button" render={<CloseButton />} className={closeClass} />}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

export type DialogHeaderProps = ComponentProps<'div'>

/** Groups the title and description. */
export function DialogHeader({ className, ...props }: DialogHeaderProps): ReactElement {
  return <div data-slot="dialog-header" className={cn(headerClass, className)} {...props} />
}

export type DialogFooterProps = ComponentProps<'div'>

/** Holds the actions. Stacked on narrow screens, the main action on top; in a row from 640px. */
export function DialogFooter({ className, ...props }: DialogFooterProps): ReactElement {
  return <div data-slot="dialog-footer" className={cn(footerClass, className)} {...props} />
}

export type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>

/** The dialog's name, announced when it opens. Card Title: Inter 20px at 600. */
export function DialogTitle({ className, ...props }: DialogTitleProps): ReactElement {
  useMarkTitle()
  return <DialogPrimitive.Title data-slot="dialog-title" className={withClassName(cn(titleClass, beforeClose), className)} {...props} />
}

export type DialogDescriptionProps = ComponentProps<typeof DialogPrimitive.Description>

/** What the dialog is about, or the consequence of its main action. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps): ReactElement {
  return <DialogPrimitive.Description data-slot="dialog-description" className={withClassName(descriptionClass, className)} {...props} />
}
