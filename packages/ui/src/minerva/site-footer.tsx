import { type ComponentProps, type Context, createContext, type ReactElement, use, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/*
 * For websites (DESIGN.md, Choose the layout): a matrix of links, one column per capability, with licence, version, language,
 * status and connectors on the left. It brings no links of its own (spec 6.4). Each list is named by
 * the title of its column.
 */

/** Every prop of `<footer>`. */
export type SiteFooterProps = ComponentProps<'footer'>

/**
 * The end of every page of a website.
 * @renders `<footer>`
 */
export function SiteFooter({ className, ...props }: SiteFooterProps): ReactElement {
  return (
    <footer
      data-slot="site-footer"
      className={cn('grid gap-12 font-body text-label font-normal text-foreground lg:grid-cols-[1fr_3fr]', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type SiteFooterAsideProps = ComponentProps<'div'>

/**
 * What belongs to the whole site: logo, licence and version badges, language select, status.
 * @renders `<div>`
 */
export function SiteFooterAside({ className, ...props }: SiteFooterAsideProps): ReactElement {
  return <div data-slot="site-footer-aside" className={cn('flex min-w-0 flex-col items-start gap-4', className)} {...props} />
}

/** Every prop of `<nav>`. */
export type SiteFooterNavProps = ComponentProps<'nav'>

/**
 * Holds up to five columns of links. Named "Footer" unless you set `aria-label`.
 * @renders `<nav>`
 */
export function SiteFooterNav({ className, ...props }: SiteFooterNavProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <nav
      data-slot="site-footer-nav"
      aria-label={t('siteFooter.label')}
      className={cn('grid min-w-0 grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5', className)}
      {...props}
    />
  )
}

const ColumnContext: Context<string | undefined> = createContext<string | undefined>(undefined)

/** Every prop of `<div>`. */
export type SiteFooterColumnProps = ComponentProps<'div'>

/**
 * One capability: a title and its links.
 * @renders `<div>`
 */
export function SiteFooterColumn({ className, ...props }: SiteFooterColumnProps): ReactElement {
  const id = useId()
  return (
    <ColumnContext value={id}>
      <div data-slot="site-footer-column" className={cn('flex min-w-0 flex-col gap-3', className)} {...props} />
    </ColumnContext>
  )
}

/** Every prop of `<h2>`. */
export type SiteFooterTitleProps = ComponentProps<'h2'>

/**
 * The capability of a column. It names the list below it.
 * @renders `<h2>`
 */
export function SiteFooterTitle({ className, ...props }: SiteFooterTitleProps): ReactElement {
  return <h2 data-slot="site-footer-title" id={use(ColumnContext)} className={cn('font-bold', className)} {...props} />
}

/** Every prop of `<ul>`. */
export type SiteFooterListProps = ComponentProps<'ul'>

/**
 * The links of a column. Each one stands in its own `<li>`.
 * @renders `<ul>`
 */
export function SiteFooterList({ className, ...props }: SiteFooterListProps): ReactElement {
  return (
    <ul data-slot="site-footer-list" aria-labelledby={use(ColumnContext)} className={cn('flex list-none flex-col items-start gap-1', className)} {...props} />
  )
}

/** The props of `SafeLink`. */
export type SiteFooterLinkProps = SafeLinkProps

/**
 * One link. It takes the props of `Link`, and the target is checked in the same way.
 * @renders `<a>`
 */
export function SiteFooterLink({ className, ...props }: SiteFooterLinkProps): ReactElement {
  return (
    <SafeLink
      data-slot="site-footer-link"
      className={cn('inline-flex min-h-6 items-center text-foreground no-underline hover:underline pointer-coarse:min-h-11', className)}
      {...props}
    />
  )
}
