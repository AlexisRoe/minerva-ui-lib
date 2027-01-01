import { Bell, CircleAlert, CircleCheck, Info, type LucideIcon, MailWarning, TriangleAlert } from 'lucide-react'
import type { AriaRole, ComponentProps, ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Alert (shadcn 4.24.1). Changes from shadcn (ADR 0031):
 * - Six variants, each with its own icon and colour: a thick bar at the start, the icon and the
 *   title, on a pale fill inside an ink edge (ADR 0044). The description keeps the full ink, because it is there to be read.
 * - The action stands beside the text, or below it on narrow screens, and never over it.
 */

/** What kind of message it is. Each has its own icon and colour. */
export type AlertVariant = 'default' | 'info' | 'success' | 'warning' | 'error' | 'suspicious'

const icons: Record<AlertVariant, LucideIcon> = {
  default: Bell,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
  suspicious: MailWarning,
}

const looks: Record<AlertVariant, string> = {
  default: 'bg-card [--behind:var(--card)]',
  info: 'bg-(--alert-info) [--bar:var(--info)] [--tone:var(--alert-info-foreground)]',
  success: 'bg-(--alert-success) [--bar:var(--success)] [--tone:var(--alert-success-foreground)]',
  warning: 'bg-(--alert-warning) [--bar:var(--warning)] [--tone:var(--alert-warning-foreground)]',
  error: 'bg-(--alert-error) [--bar:var(--error)] [--tone:var(--alert-error-foreground)]',
  suspicious: 'bg-(--alert-suspicious) [--bar:var(--suspicious)] [--tone:var(--alert-suspicious-foreground)]',
}

/** Every prop of `<div>`, and these. */
export type AlertProps = ComponentProps<'div'> & {
  /**
   * What kind of message it is. `success` is for something that worked, never for an email that looks safe. `suspicious` is for something that may be an attack, and always says so in words.
   * @default 'default'
   */
  variant?: AlertVariant | undefined
  /** Another icon in place of the variant's own, or `null` for none. */
  icon?: ReactNode
  /**
   * How screen readers announce it. `alert` interrupts when it appears, `status` waits until the reader
   * has finished, and `note` announces nothing, for text that is there from the start.
   * @default 'alert'
   */
  role?: AriaRole | undefined
}

/**
 * A message that stays in the page. Screen readers read it at once when it appears.
 * @renders `<div role="alert">`
 */
export function Alert({ className, variant = 'default', role = 'alert', icon, children, ...props }: AlertProps): ReactElement {
  const Drawing = icons[variant]
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={role}
      className={cn(
        'grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-y-1 rounded-lg p-4 ps-6 font-body text-label font-normal text-card-foreground ring-1 ring-border ring-inset [--bar:var(--card-foreground)] [--tone:var(--card-foreground)]',
        "relative before:absolute before:inset-y-0 before:start-0 before:w-2 before:bg-(--bar) before:content-['']",
        '[&>svg]:col-start-1 [&>svg]:row-span-3 [&>svg]:me-2.5 [&>svg]:size-5 [&>svg]:text-(--tone) *:data-[slot=alert-title]:text-(--tone)',
        looks[variant],
        className,
      )}
      {...props}
    >
      {icon === undefined ? <Drawing aria-hidden="true" strokeWidth={2} absoluteStrokeWidth /> : icon}
      {children}
    </div>
  )
}

/** Every prop of `<div>`. */
export type AlertTitleProps = ComponentProps<'div'>

/**
 * What happened, in a few words.
 * @renders `<div>`
 */
export function AlertTitle({ className, ...props }: AlertTitleProps): ReactElement {
  return <div data-slot="alert-title" className={cn('col-start-2 text-body font-bold', className)} {...props} />
}

/** Every prop of `<div>`. */
export type AlertDescriptionProps = ComponentProps<'div'>

/**
 * What it means, and what to do.
 * @renders `<div>`
 */
export function AlertDescription({ className, ...props }: AlertDescriptionProps): ReactElement {
  return <div data-slot="alert-description" className={cn('col-start-2 wrap-anywhere', className)} {...props} />
}

/** Every prop of `<div>`. */
export type AlertActionProps = ComponentProps<'div'>

/**
 * One button or link that helps. Below the text under 640px.
 * @renders `<div>`
 */
export function AlertAction({ className, ...props }: AlertActionProps): ReactElement {
  return (
    <div
      data-slot="alert-action"
      className={cn('col-start-2 mt-2.5 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:ms-4 sm:self-center', className)}
      {...props}
    />
  )
}
