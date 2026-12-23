import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { type ComponentProps, type ReactElement, useRef } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { backdropClass, descriptionClass, footerClass, headerClass, panelClass, TitleCheck, TitleContext, titleClass, useMarkTitle } from '../lib/overlay.tsx'

/*
 * Adapted from shadcn's base-nova Dialog (shadcn 4.24.1). Base UI traps focus, returns it on
 * close, closes on Escape and links the title and description. Changes from shadcn:
 * - No built-in close button, so the dialog carries no English text. Put a DialogClose in the
 *   footer and label it with a verb.
 * - Opening and closing fade over 120ms, and the panel zooms from 95%; the base layer turns this
 *   off under reduced motion.
 * - In development, a dialog without a title logs an error (spec 6.3).
 */

export type DialogProps = ComponentProps<typeof DialogPrimitive.Root>

/** Holds the dialog's open state. Controlled with `open` and `onOpenChange`, or uncontrolled. */
export function Dialog(props: DialogProps): ReactElement {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

export type DialogTriggerProps = ComponentProps<typeof DialogPrimitive.Trigger>

/** Opens the dialog. Use `render={<Button />}` to make it a Minerva button. */
export function DialogTrigger(props: DialogTriggerProps): ReactElement {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

export type DialogCloseProps = ComponentProps<typeof DialogPrimitive.Close>

/** Closes the dialog. Use `render={<Button variant="secondary" />}` and a verb as the label. */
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

export type DialogContentProps = ComponentProps<typeof DialogPrimitive.Popup>

/**
 * The dialog panel, with its portal and backdrop. Needs a DialogTitle. A white card on Paper and
 * Night Card on Midnight, 16px radius, the card shadow and 24px padding (DESIGN.md).
 */
export function DialogContent({ className, children, ...props }: DialogContentProps): ReactElement {
  const title = useRef(false)
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup data-slot="dialog-content" className={withClassName(panelClass, className)} {...props}>
        <TitleContext value={title}>{children}</TitleContext>
        <TitleCheck title={title} name="Dialog" doc="dialog" />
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
  return <DialogPrimitive.Title data-slot="dialog-title" className={withClassName(titleClass, className)} {...props} />
}

export type DialogDescriptionProps = ComponentProps<typeof DialogPrimitive.Description>

/** What the dialog is about, or the consequence of its main action. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps): ReactElement {
  return <DialogPrimitive.Description data-slot="dialog-description" className={withClassName(descriptionClass, className)} {...props} />
}
