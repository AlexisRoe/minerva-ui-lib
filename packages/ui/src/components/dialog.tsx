import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { type ComponentProps, createContext, type ReactElement, type RefObject, use, useCallback, useEffect, useRef } from 'react'
import { CloseButton } from '../lib/close-button.tsx'
import { cn, withClassName } from '../lib/cn.ts'
import { usePart } from '../lib/direction.ts'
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

/** `alert` is a question that needs an answer. */
export type DialogVariant = 'default' | 'alert'

const VariantContext = createContext<DialogVariant>('default')

/** Every prop of Base UI's `Dialog.Root`, and these. */
export type DialogProps = ComponentProps<typeof DialogPrimitive.Root> & {
  /**
   * `alert` asks before something that cannot be undone. It needs an answer: a click outside does
   * not close it, and focus starts on the harmless way out.
   * @default 'default'
   */
  variant?: DialogVariant | undefined
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when the dialog wants to open or close. */
  onOpenChange?: ComponentProps<typeof DialogPrimitive.Root>['onOpenChange']
  /**
   * Whether it is open at first, when the dialog keeps track itself.
   * @default false
   */
  defaultOpen?: boolean | undefined
}

/**
 * Holds the parts, and whether the dialog is open. Controlled with `open` and `onOpenChange`, or not.
 * @renders nothing
 */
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

/** Every prop of `<button>`, and `render`. */
export type DialogTriggerProps = ComponentProps<typeof DialogPrimitive.Trigger>

/**
 * Opens the dialog. Use `render={<Button />}` to make it a Minerva button.
 * @renders `<button>`
 */
export function DialogTrigger(props: DialogTriggerProps): ReactElement {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type DialogCloseProps = ComponentProps<typeof DialogPrimitive.Close>

/**
 * Closes the dialog. Label it with a verb, and use `render={<Button variant="secondary" />}`. In an
 * alert it is the harmless answer ("Keep email"), and has focus first.
 * @renders `<button>`
 */
export function DialogClose(props: DialogCloseProps): ReactElement {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

/** The props of Base UI's `Dialog.Portal`. */
export type DialogPortalProps = ComponentProps<typeof DialogPrimitive.Portal>

/**
 * Puts its content above the page. Only for custom layouts: `DialogContent` already includes one.
 */
export function DialogPortal(props: DialogPortalProps): ReactElement {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...usePart()} {...props} />
}

/** Every prop of `<div>`. */
export type DialogOverlayProps = ComponentProps<typeof DialogPrimitive.Backdrop>

/**
 * Dims the page behind the dialog. Only for custom layouts: `DialogContent` already includes one.
 * @renders `<div>`
 */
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

/** Every prop of `<div>`, and these. */
export type DialogContentProps = ComponentProps<typeof DialogPrimitive.Popup> & {
  /**
   * Puts an X in the top right corner.
   * @default `true`, and `false` in an alert
   */
  showCloseButton?: boolean | undefined
}

/**
 * The panel with everything the dialog says. Needs a `DialogTitle`.
 * @renders portal, backdrop and panel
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

/** Every prop of `<div>`. */
export type DialogHeaderProps = ComponentProps<'div'>

/**
 * Groups the title and the description.
 * @renders `<div>`
 */
export function DialogHeader({ className, ...props }: DialogHeaderProps): ReactElement {
  return <div data-slot="dialog-header" className={cn(headerClass, className)} {...props} />
}

/** Every prop of `<div>`. */
export type DialogFooterProps = ComponentProps<'div'>

/**
 * Holds the actions. Stacked below 640px, with the main action on top.
 * @renders `<div>`
 */
export function DialogFooter({ className, ...props }: DialogFooterProps): ReactElement {
  return <div data-slot="dialog-footer" className={cn(footerClass, className)} {...props} />
}

/** Every prop of `<h2>`, and `render`. */
export type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>

/**
 * The dialog's name, announced when it opens.
 * @renders `<h2>`
 */
export function DialogTitle({ className, ...props }: DialogTitleProps): ReactElement {
  useMarkTitle()
  return <DialogPrimitive.Title data-slot="dialog-title" className={withClassName(cn(titleClass, beforeClose), className)} {...props} />
}

/** Every prop of `<p>`, and `render`. */
export type DialogDescriptionProps = ComponentProps<typeof DialogPrimitive.Description>

/**
 * What the dialog is about, or the consequence of its main action.
 * @renders `<p>`
 */
export function DialogDescription({ className, ...props }: DialogDescriptionProps): ReactElement {
  return <DialogPrimitive.Description data-slot="dialog-description" className={withClassName(descriptionClass, className)} {...props} />
}
