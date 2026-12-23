import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * DESIGN.md, Layout: a floating white pill at the top, with the logo left, the sections in the centre
 * and the actions right. It brings no links of its own: every route belongs to the app (spec 6.4).
 *
 * Where everything fits in one row it stays in view while the page scrolls. On a narrow screen it
 * wraps, has the corners of a card, and scrolls away, because it would cover a third of a phone.
 */

export type AppNavProps = ComponentProps<'header'>

/** The bar at the top of every page. Put a SkipLink before it. */
export function AppNav({ className, ...props }: AppNavProps): ReactElement {
  return (
    <header
      data-slot="app-nav"
      className={cn(
        'z-40 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-card px-4 py-2 text-card-foreground shadow-card',
        '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
        'lg:sticky lg:top-4 lg:flex-nowrap lg:rounded-full lg:px-6',
        className,
      )}
      {...props}
    />
  )
}

export type AppNavBrandProps = ComponentProps<'div'>

/** The logo, usually inside a link to the start page. */
export function AppNavBrand({ className, ...props }: AppNavBrandProps): ReactElement {
  return <div data-slot="app-nav-brand" className={cn('flex shrink-0 items-center', className)} {...props} />
}

export type AppNavLinksProps = ComponentProps<'div'>

/** The main sections: a NavigationMenu. On a narrow screen it takes a row of its own, last. */
export function AppNavLinks({ className, ...props }: AppNavLinksProps): ReactElement {
  return (
    <div
      data-slot="app-nav-links"
      className={cn('order-last flex w-full min-w-0 justify-start lg:order-none lg:w-auto lg:justify-center', className)}
      {...props}
    />
  )
}

export type AppNavActionsProps = ComponentProps<'div'>

/** Language select, sign-in and the one primary action. */
export function AppNavActions({ className, ...props }: AppNavActionsProps): ReactElement {
  return <div data-slot="app-nav-actions" className={cn('flex flex-wrap items-center gap-2', className)} {...props} />
}
