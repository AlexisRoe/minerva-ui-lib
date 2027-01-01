import { Menu } from 'lucide-react'
import { type ComponentProps, type MouseEvent, type ReactElement, type ReactNode, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '../components/drawer.tsx'
import { IconButton } from '../components/icon-button.tsx'
import { cn } from '../lib/cn.ts'

/*
 * For websites (DESIGN.md, Choose the layout): a bar over the full width with a line below it, with the logo at the start, the sections in the centre
 * and the actions at the end. It brings no links of its own: every route belongs to the app (spec 6.4).
 *
 * Below 1024px the sections move into a drawer behind a menu button, so the bar
 * is one row at every width and stays in view while the page scrolls.
 */

/** Every prop of `<header>`. */
export type SiteNavProps = ComponentProps<'header'>

/**
 * The bar at the top of every page of a website. One row that stays in view while the page scrolls.
 * @renders `<header>`
 */
export function SiteNav({ className, ...props }: SiteNavProps): ReactElement {
  return (
    <header
      data-slot="site-nav"
      className={cn(
        'sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-border bg-card [--behind:var(--card)] py-3 text-card-foreground',
        // The bar reaches both edges of the window; its content keeps to the column of a Container.
        'px-4 sm:px-[max(1.5rem,50%-38.5rem)]',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<div>`. */
export type SiteNavBrandProps = ComponentProps<'div'>

/**
 * Holds the logo, in a link to the start page.
 * @renders `<div>`
 */
export function SiteNavBrand({ className, ...props }: SiteNavBrandProps): ReactElement {
  return <div data-slot="site-nav-brand" className={cn('flex shrink-0 items-center', className)} {...props} />
}

/** Every prop of `<div>`. */
export type SiteNavLinksProps = ComponentProps<'div'>

/**
 * The main sections: a `NavigationMenu`. Hidden below 1024px, where `SiteNavMenu` holds them.
 * @renders `<div>`
 */
export function SiteNavLinks({ className, ...props }: SiteNavLinksProps): ReactElement {
  return <div data-slot="site-nav-links" className={cn('flex min-w-0 justify-center max-lg:hidden', className)} {...props} />
}

/** Every prop of `<div>`. */
export type SiteNavActionsProps = ComponentProps<'div'>

/**
 * Language select, sign-in, the one primary button, and `SiteNavMenu` last.
 * @renders `<div>`
 */
export function SiteNavActions({ className, ...props }: SiteNavActionsProps): ReactElement {
  return <div data-slot="site-nav-actions" className={cn('flex shrink-0 items-center gap-2', className)} {...props} />
}

/** The content of the menu. */
export type SiteNavMenuProps = {
  /** The same sections as in `SiteNavLinks`, and whatever else has no room in the bar. */
  children: ReactNode
}

/**
 * The way to the sections below 1024px, and only there. A link in it closes the drawer.
 * @renders a button and a `Drawer`
 */
export function SiteNavMenu({ children }: SiteNavMenuProps): ReactElement {
  const { t } = useTranslation('ui')
  const [open, setOpen] = useState(false)
  const followed = useRef(false)

  function follow(event: MouseEvent): void {
    if (!(event.target instanceof Element && event.target.closest('a'))) return
    followed.current = true
    setOpen(false)
  }

  return (
    <Drawer
      swipeDirection="end"
      open={open}
      onOpenChange={(next) => {
        followed.current = false
        setOpen(next)
      }}
    >
      <DrawerTrigger render={<IconButton aria-label={t('siteNav.menu')} className="lg:hidden" />}>
        <Menu aria-hidden="true" strokeWidth={2} absoluteStrokeWidth />
      </DrawerTrigger>
      {/* After a link, focus belongs to the new page and not to the menu button. */}
      <DrawerContent data-slot="site-nav-menu" onClick={follow} finalFocus={() => !followed.current}>
        <DrawerTitle>{t('siteNav.menu')}</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  )
}
