import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { type ComponentProps, createContext, type ReactElement, type RefObject, use, useEffect, useRef } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Dialog (shadcn 4.24.1). Base UI traps focus, returns it on
 * close, closes on Escape and links the title and description. Changes from shadcn:
 * - No built-in close button, so the dialog carries no English text. Put a DialogClose in the
 *   footer and label it with a verb.
 * - Opening and closing fade over 120ms, and the panel zooms from 95%; the base layer turns this
 *   off under reduced motion.
 * - In development, a dialog without a title logs an error (spec 6.3).
 */

const fade = 'transition-opacity duration-120 data-starting-style:opacity-0 data-ending-style:opacity-0'
/* The panel also zooms from 95%, as in shadcn (OPEN-QUESTIONS P2-9). Reduced motion turns it off. */
const fadeAndZoom =
  'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0'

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
  return <DialogPrimitive.Backdrop data-slot="dialog-overlay" className={withClassName(cn('fixed inset-0 z-50 bg-overlay', fade), className)} {...props} />
}

/** Set by DialogTitle, read after the content has rendered. */
const TitleContext = createContext<RefObject<boolean> | null>(null)

function TitleCheck({ title }: { title: RefObject<boolean> }): null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !title.current) {
      console.error(
        'DialogContent has no DialogTitle. Screen readers announce a dialog by its title, so add <DialogTitle> inside <DialogContent>. See docs/components/dialog.md.',
      )
    }
  }, [title])
  return null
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
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={withClassName(
          cn(
            'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4',
            'rounded-xl bg-popover p-6 text-popover-foreground shadow-card',
            // Secondary buttons on a white card take the darker fill (DESIGN.md, Secondary Button).
            '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
            fadeAndZoom,
          ),
          className,
        )}
        {...props}
      >
        <TitleContext value={title}>{children}</TitleContext>
        <TitleCheck title={title} />
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

export type DialogHeaderProps = ComponentProps<'div'>

/** Groups the title and description. */
export function DialogHeader({ className, ...props }: DialogHeaderProps): ReactElement {
  return <div data-slot="dialog-header" className={cn('flex flex-col gap-2', className)} {...props} />
}

export type DialogFooterProps = ComponentProps<'div'>

/** Holds the actions. Stacked on narrow screens, the main action on top; in a row from 640px. */
export function DialogFooter({ className, ...props }: DialogFooterProps): ReactElement {
  return <div data-slot="dialog-footer" className={cn('flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end', className)} {...props} />
}

export type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>

/** The dialog's name, announced when it opens. Card Title: Inter 20px at 600. */
export function DialogTitle({ className, ...props }: DialogTitleProps): ReactElement {
  const title = use(TitleContext)
  useEffect(() => {
    if (title) title.current = true
  }, [title])
  return <DialogPrimitive.Title data-slot="dialog-title" className={withClassName('font-display text-title font-semibold', className)} {...props} />
}

export type DialogDescriptionProps = ComponentProps<typeof DialogPrimitive.Description>

/** What the dialog is about, or the consequence of its main action. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps): ReactElement {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={withClassName('font-body text-body font-light text-muted-foreground', className)}
      {...props}
    />
  )
}
