import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { type ComponentProps, type ReactElement, type RefObject, useCallback, useEffect, useRef } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { backdropClass, descriptionClass, footerClass, headerClass, panelClass, TitleCheck, TitleContext, titleClass, useMarkTitle } from '../lib/overlay.tsx'
import { Button, type ButtonProps, type ButtonVariant } from './button.tsx'

/*
 * Adapted from shadcn's base-nova AlertDialog (shadcn 4.24.1). Base UI traps focus, returns it on
 * close, closes on Escape and ignores clicks outside. Changes from shadcn:
 * - Focus starts on AlertDialogCancel, wherever it stands: the least harmful action (spec 6.3).
 * - AlertDialogAction is red by default (ADR 0024). Like shadcn's, it does not close the dialog.
 * - The panel is Dialog's (DESIGN.md), so there is no `size` and no AlertDialogMedia.
 * - In development, a missing title or a missing cancel button logs an error.
 */

export type AlertDialogProps = ComponentProps<typeof AlertDialogPrimitive.Root>

/** Holds the open state. Control it with `open` and `onOpenChange` to close it after the action. */
export function AlertDialog(props: AlertDialogProps): ReactElement {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

export type AlertDialogTriggerProps = ComponentProps<typeof AlertDialogPrimitive.Trigger>

/** Opens the dialog. Use `render={<Button variant="secondary" />}` to make it a Minerva button. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps): ReactElement {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

export type AlertDialogPortalProps = ComponentProps<typeof AlertDialogPrimitive.Portal>

/** Renders the overlay into document.body, where it inherits the ground from <html>. */
export function AlertDialogPortal(props: AlertDialogPortalProps): ReactElement {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

export type AlertDialogOverlayProps = ComponentProps<typeof AlertDialogPrimitive.Backdrop>

/** The backdrop. AlertDialogContent includes one. */
export function AlertDialogOverlay({ className, ...props }: AlertDialogOverlayProps): ReactElement {
  return <AlertDialogPrimitive.Backdrop data-slot="alert-dialog-overlay" className={withClassName(backdropClass, className)} {...props} />
}

const findCancel = (popup: HTMLElement | null) => popup?.querySelector<HTMLElement>('[data-slot="alert-dialog-cancel"]')

function CancelCheck({ popup }: { popup: RefObject<HTMLElement | null> }): null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !findCancel(popup.current)) {
      console.error(
        'AlertDialogContent has no AlertDialogCancel. Focus starts on the least harmful action, so add <AlertDialogCancel>. See docs/components/alert-dialog.md.',
      )
    }
  }, [popup])
  return null
}

export type AlertDialogContentProps = ComponentProps<typeof AlertDialogPrimitive.Popup>

/** The panel, with its portal and backdrop. Needs an AlertDialogTitle and an AlertDialogCancel. */
export function AlertDialogContent({ className, children, ref, ...props }: AlertDialogContentProps): ReactElement {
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
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={withClassName(panelClass, className)}
        initialFocus={() => findCancel(popup.current) ?? true}
        ref={setPopup}
        {...props}
      >
        <TitleContext value={title}>{children}</TitleContext>
        <TitleCheck title={title} name="AlertDialog" doc="alert-dialog" />
        <CancelCheck popup={popup} />
      </AlertDialogPrimitive.Popup>
    </AlertDialogPortal>
  )
}

export type AlertDialogHeaderProps = ComponentProps<'div'>

/** Groups the title and description. */
export function AlertDialogHeader({ className, ...props }: AlertDialogHeaderProps): ReactElement {
  return <div data-slot="alert-dialog-header" className={cn(headerClass, className)} {...props} />
}

export type AlertDialogFooterProps = ComponentProps<'div'>

/** Holds the two actions, the cancel button first. Stacked on narrow screens, in a row from 640px. */
export function AlertDialogFooter({ className, ...props }: AlertDialogFooterProps): ReactElement {
  return <div data-slot="alert-dialog-footer" className={cn(footerClass, className)} {...props} />
}

export type AlertDialogTitleProps = ComponentProps<typeof AlertDialogPrimitive.Title>

/** The question, announced when the dialog opens: "Delete this email?" */
export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps): ReactElement {
  useMarkTitle()
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={withClassName(titleClass, className)} {...props} />
}

export type AlertDialogDescriptionProps = ComponentProps<typeof AlertDialogPrimitive.Description>

/** The consequence of the action, in plain words. */
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps): ReactElement {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={withClassName(descriptionClass, className)} {...props} />
}

export type AlertDialogActionProps = ButtonProps

/** Does what the title asks. Label it with the verb: "Delete email". It does not close the dialog. */
export function AlertDialogAction({ variant = 'destructive', ...props }: AlertDialogActionProps): ReactElement {
  return <Button data-slot="alert-dialog-action" variant={variant} {...props} />
}

export type AlertDialogCancelProps = ComponentProps<typeof AlertDialogPrimitive.Close> & {
  /** @default 'secondary' */
  variant?: ButtonVariant | undefined
}

/** Closes the dialog without acting, and has focus when it opens. Name the result: "Keep email". */
export function AlertDialogCancel({ variant = 'secondary', ...props }: AlertDialogCancelProps): ReactElement {
  return <AlertDialogPrimitive.Close render={<Button variant={variant} />} {...props} data-slot="alert-dialog-cancel" />
}
