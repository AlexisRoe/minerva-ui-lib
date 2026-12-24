import { ChevronRight, Ellipsis, House } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/*
 * Adapted from shadcn's base-nova Breadcrumb (shadcn 4.24.1). Changes from shadcn:
 * - Links go through SafeLink's check (spec 8.2).
 * - The current page is plain text with aria-current, not a disabled link.
 * - All levels keep the full ink. The current page stands on a chip, and BreadcrumbHome is a house.
 * - The ellipsis has a name screen readers can read, so it can label a menu button.
 */

export type BreadcrumbProps = ComponentProps<'nav'>

/** The navigation landmark. Its name comes from the `ui` strings. */
export function Breadcrumb(props: BreadcrumbProps): ReactElement {
  const { t } = useTranslation('ui')
  return <nav data-slot="breadcrumb" aria-label={t('breadcrumb.label')} {...props} />
}

export type BreadcrumbListProps = ComponentProps<'ol'>

/** The levels, from the top one to the current page. Wraps on narrow screens. */
export function BreadcrumbList({ className, ...props }: BreadcrumbListProps): ReactElement {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn('flex flex-wrap items-center gap-1.5 font-body text-label font-light wrap-break-word text-foreground', className)}
      {...props}
    />
  )
}

export type BreadcrumbItemProps = ComponentProps<'li'>

/** One level. */
export function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps): ReactElement {
  return <li data-slot="breadcrumb-item" className={cn('inline-flex min-w-0 items-center gap-1', className)} {...props} />
}

export type BreadcrumbLinkProps = SafeLinkProps

/** A link to a level above. The target is checked, as in Link. */
export function BreadcrumbLink({ className, ...props }: BreadcrumbLinkProps): ReactElement {
  return (
    <SafeLink
      data-slot="breadcrumb-link"
      className={cn('inline-flex min-h-6 items-center text-foreground no-underline underline-offset-4 hover:underline pointer-coarse:min-h-11', className)}
      {...props}
    />
  )
}

export type BreadcrumbPageProps = ComponentProps<'span'>

export type BreadcrumbHomeProps = Omit<BreadcrumbLinkProps, 'children'>

/** The first level: a house that leads to the start page. Screen readers hear "Start page", unless you set `aria-label`. */
export function BreadcrumbHome({ className, ...props }: BreadcrumbHomeProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <BreadcrumbLink data-slot="breadcrumb-home" aria-label={t('breadcrumb.home')} className={cn('min-w-6 justify-center rounded-md', className)} {...props}>
      <House aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
    </BreadcrumbLink>
  )
}

/** The current page, the last level, on a chip. Not a link. */
export function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps): ReactElement {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn('min-w-0 rounded-md bg-(--secondary-on-card) px-2 py-0.5 font-medium', className)}
      {...props}
    />
  )
}

export type BreadcrumbSeparatorProps = ComponentProps<'li'>

/** The mark between two levels: a chevron, or your own as children. Hidden from screen readers. */
export function BreadcrumbSeparator({ className, children, ...props }: BreadcrumbSeparatorProps): ReactElement {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" className={cn('[&>svg]:size-3.5', className)} {...props}>
      {children ?? <ChevronRight className="rtl:rotate-180" />}
    </li>
  )
}

export type BreadcrumbEllipsisProps = ComponentProps<'span'>

/** Stands for levels left out. Put it in a DropdownMenuTrigger to make them reachable. */
export function BreadcrumbEllipsis({ className, ...props }: BreadcrumbEllipsisProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <span data-slot="breadcrumb-ellipsis" className={cn('flex size-6 items-center justify-center [&>svg]:size-4', className)} {...props}>
      <Ellipsis aria-hidden="true" />
      <span className="sr-only">{t('breadcrumb.more')}</span>
    </span>
  )
}
