import { type ComponentProps, type Context, createContext, type ReactElement, use, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/*
 * For websites (DESIGN.md, Choose the layout): a matrix of links, one column per capability, with licence, version, language,
 * status and connectors on the left. It brings no links of its own (spec 6.4). Each list is named by
 * the title of its column.
 */

export type AppFooterProps = ComponentProps<'footer'>

/** The end of every page. */
export function AppFooter({ className, ...props }: AppFooterProps): ReactElement {
  return (
    <footer data-slot="app-footer" className={cn('grid gap-12 font-body text-label font-light text-foreground lg:grid-cols-[1fr_3fr]', className)} {...props} />
  )
}

export type AppFooterAsideProps = ComponentProps<'div'>

/** The left side: logo, licence and version badges, language select, status. */
export function AppFooterAside({ className, ...props }: AppFooterAsideProps): ReactElement {
  return <div data-slot="app-footer-aside" className={cn('flex min-w-0 flex-col items-start gap-4', className)} {...props} />
}

export type AppFooterNavProps = ComponentProps<'nav'>

/** The columns of links. Named "Footer" unless you set `aria-label`. */
export function AppFooterNav({ className, ...props }: AppFooterNavProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <nav
      data-slot="app-footer-nav"
      aria-label={t('appFooter.label')}
      className={cn('grid min-w-0 grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5', className)}
      {...props}
    />
  )
}

const ColumnContext: Context<string | undefined> = createContext<string | undefined>(undefined)

export type AppFooterColumnProps = ComponentProps<'div'>

/** One capability: a title and its links. */
export function AppFooterColumn({ className, ...props }: AppFooterColumnProps): ReactElement {
  const id = useId()
  return (
    <ColumnContext value={id}>
      <div data-slot="app-footer-column" className={cn('flex min-w-0 flex-col gap-3', className)} {...props} />
    </ColumnContext>
  )
}

export type AppFooterTitleProps = ComponentProps<'h2'>

export function AppFooterTitle({ className, ...props }: AppFooterTitleProps): ReactElement {
  return <h2 data-slot="app-footer-title" id={use(ColumnContext)} className={cn('font-medium', className)} {...props} />
}

export type AppFooterListProps = ComponentProps<'ul'>

/** The links of a column. Each one stands in its own `<li>`. */
export function AppFooterList({ className, ...props }: AppFooterListProps): ReactElement {
  return (
    <ul data-slot="app-footer-list" aria-labelledby={use(ColumnContext)} className={cn('flex list-none flex-col items-start gap-1', className)} {...props} />
  )
}

export type AppFooterLinkProps = SafeLinkProps

/** One link, in Link Ink. The target is checked, as in Link. */
export function AppFooterLink({ className, ...props }: AppFooterLinkProps): ReactElement {
  return (
    <SafeLink
      data-slot="app-footer-link"
      className={cn('inline-flex min-h-6 items-center text-anchor no-underline hover:underline pointer-coarse:min-h-11', className)}
      {...props}
    />
  )
}
