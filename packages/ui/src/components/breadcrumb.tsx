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

/** Every prop of `<nav>`. */
export type BreadcrumbProps = ComponentProps<'nav'>

/**
 * Shows where a page sits, and the way back up. Named "Breadcrumb" for screen readers, from the `ui` strings.
 * @renders `<nav>`
 */
export function Breadcrumb(props: BreadcrumbProps): ReactElement {
  const { t } = useTranslation('ui')
  return <nav data-slot="breadcrumb" aria-label={t('breadcrumb.label')} {...props} />
}

/** Every prop of `<ol>`. */
export type BreadcrumbListProps = ComponentProps<'ol'>

/**
 * The levels, from the top one to the current page. Wraps on narrow screens.
 * @renders `<ol>`
 */
export function BreadcrumbList({ className, ...props }: BreadcrumbListProps): ReactElement {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn('flex flex-wrap items-center gap-1.5 font-body text-label font-light wrap-break-word text-foreground', className)}
      {...props}
    />
  )
}

/** Every prop of `<li>`. */
export type BreadcrumbItemProps = ComponentProps<'li'>

/**
 * One level.
 * @renders `<li>`
 */
export function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps): ReactElement {
  return <li data-slot="breadcrumb-item" className={cn('inline-flex min-w-0 items-center gap-1', className)} {...props} />
}

/** The props of `Link`. */
export type BreadcrumbLinkProps = SafeLinkProps

/**
 * A link to a level above. The target is checked, as in `Link`.
 * @renders `<a>`
 */
export function BreadcrumbLink({ className, ...props }: BreadcrumbLinkProps): ReactElement {
  return (
    <SafeLink
      data-slot="breadcrumb-link"
      className={cn('inline-flex min-h-6 items-center text-foreground no-underline underline-offset-4 hover:underline pointer-coarse:min-h-11', className)}
      {...props}
    />
  )
}

/** Every prop of `<span>`. */
export type BreadcrumbPageProps = ComponentProps<'span'>

/** The props of `BreadcrumbLink`, except `children`. */
export type BreadcrumbHomeProps = Omit<BreadcrumbLinkProps, 'children'>

/**
 * The first level, as a house that leads to the start page. Read as "Start page", from the `ui`
 * strings, unless you set `aria-label`.
 * @renders `<a>`
 */
export function BreadcrumbHome({ className, ...props }: BreadcrumbHomeProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <BreadcrumbLink data-slot="breadcrumb-home" aria-label={t('breadcrumb.home')} className={cn('min-w-6 justify-center rounded-md', className)} {...props}>
      <House aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
    </BreadcrumbLink>
  )
}

/**
 * The current page, on a chip, with `aria-current="page"`. It is the last level, and not a link.
 * @renders `<span>`
 */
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

/** Every prop of `<li>`. */
export type BreadcrumbSeparatorProps = ComponentProps<'li'>

/**
 * The mark between two levels: a chevron, or your own as children. Screen readers skip it.
 * @renders `<li>`
 */
export function BreadcrumbSeparator({ className, children, ...props }: BreadcrumbSeparatorProps): ReactElement {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" className={cn('[&>svg]:size-3.5', className)} {...props}>
      {children ?? <ChevronRight className="rtl:rotate-180" />}
    </li>
  )
}

/** Every prop of `<span>`. */
export type BreadcrumbEllipsisProps = ComponentProps<'span'>

/**
 * Three dots that stand for the levels left out, read as "More levels". Put it in a
 * `DropdownMenuTrigger`, so people can reach them.
 * @renders `<span>`
 */
export function BreadcrumbEllipsis({ className, ...props }: BreadcrumbEllipsisProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <span data-slot="breadcrumb-ellipsis" className={cn('flex size-6 items-center justify-center [&>svg]:size-4', className)} {...props}>
      <Ellipsis aria-hidden="true" />
      <span className="sr-only">{t('breadcrumb.more')}</span>
    </span>
  )
}
