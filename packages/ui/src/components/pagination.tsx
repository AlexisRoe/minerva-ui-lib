import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'
import { buttonVariants } from './button.tsx'

/*
 * Adapted from shadcn's base-nova Pagination (shadcn 4.24.1). Changes from shadcn:
 * - Pages are links that look like buttons. shadcn renders them through Button, and Base UI then
 *   gives the link role="button".
 * - Links go through SafeLink's check (spec 8.2).
 * - The words come from the `ui` strings.
 */

/** Every prop of `<nav>`. */
export type PaginationProps = ComponentProps<'nav'>

/**
 * Moves through a long list one page at a time. Named "Pagination" for screen readers, from the `ui`
 * strings. With two on a page, give each its own `aria-label`.
 * @renders `<nav>`
 */
export function Pagination({ className, ...props }: PaginationProps): ReactElement {
  const { t } = useTranslation('ui')
  return <nav data-slot="pagination" aria-label={t('pagination.label')} className={cn('flex w-full justify-center', className)} {...props} />
}

/** Every prop of `<ul>`. */
export type PaginationContentProps = ComponentProps<'ul'>

/**
 * The list of pages. Wraps on narrow screens.
 * @renders `<ul>`
 */
export function PaginationContent({ className, ...props }: PaginationContentProps): ReactElement {
  return <ul data-slot="pagination-content" className={cn('flex flex-wrap items-center gap-1', className)} {...props} />
}

/** Every prop of `<li>`. */
export type PaginationItemProps = ComponentProps<'li'>

/**
 * One place in the list.
 * @renders `<li>`
 */
export function PaginationItem(props: PaginationItemProps): ReactElement {
  return <li data-slot="pagination-item" {...props} />
}

/** The props of `Link`, and this one. */
export type PaginationLinkProps = SafeLinkProps & {
  /** Marks the page people are on. Set it on exactly one link. */
  isActive?: boolean | undefined
}

/**
 * A link to one page. The target is checked, as in `Link`.
 * @renders `<a>`
 */
export function PaginationLink({ className, isActive = false, ...props }: PaginationLinkProps): ReactElement {
  return (
    <SafeLink
      data-slot="pagination-link"
      data-active={isActive ? '' : undefined}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        buttonVariants({ variant: isActive ? 'secondary' : 'ghost' }),
        'min-w-9 px-2 tabular-nums no-underline pointer-coarse:min-w-11',
        // The outline and the heavier numeral mark the page without relying on the fill.
        isActive && 'font-medium ring-1 ring-border',
        className,
      )}
      {...props}
    />
  )
}

/** The props of `PaginationLink`, with `text` in place of `children`. */
export type PaginationStepProps = Omit<PaginationLinkProps, 'isActive' | 'children'> & {
  /**
   * The visible word. If you change it, change `aria-label` to match.
   * @default from the `ui` strings
   */
  text?: string | undefined
}

/**
 * Goes to the page before. An arrow and a word, and below 640px only the arrow. Leave it out on the first page.
 * @renders `<a>`
 */
export function PaginationPrevious({ className, text, ...props }: PaginationStepProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <PaginationLink aria-label={t('pagination.previousPage')} rel="prev" className={cn('sm:pr-3', className)} {...props}>
      <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
      <span className="hidden sm:block">{text ?? t('pagination.previous')}</span>
    </PaginationLink>
  )
}

/**
 * Goes to the page after. An arrow and a word, and below 640px only the arrow. Leave it out on the last page.
 * @renders `<a>`
 */
export function PaginationNext({ className, text, ...props }: PaginationStepProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <PaginationLink aria-label={t('pagination.nextPage')} rel="next" className={cn('sm:pl-3', className)} {...props}>
      <span className="hidden sm:block">{text ?? t('pagination.next')}</span>
      <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
    </PaginationLink>
  )
}

/** Every prop of `<span>`. */
export type PaginationEllipsisProps = ComponentProps<'span'>

/**
 * Three dots that stand for the pages left out. Read as "More pages".
 * @renders `<span>`
 */
export function PaginationEllipsis({ className, ...props }: PaginationEllipsisProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <span data-slot="pagination-ellipsis" className={cn('flex size-9 items-center justify-center text-foreground [&>svg]:size-4', className)} {...props}>
      <Ellipsis aria-hidden="true" />
      <span className="sr-only">{t('pagination.more')}</span>
    </span>
  )
}
