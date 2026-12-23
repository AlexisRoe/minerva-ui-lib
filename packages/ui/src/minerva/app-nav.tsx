import { Menu, X } from 'lucide-react'
import { type ComponentProps, type MouseEvent, type ReactElement, type ReactNode, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from '../components/drawer.tsx'
import { IconButton } from '../components/icon-button.tsx'
import { cn } from '../lib/cn.ts'

/*
 * DESIGN.md, Layout: a floating white pill at the top, with the logo left, the sections in the centre
 * and the actions right. It brings no links of its own: every route belongs to the app (spec 6.4).
 *
 * Below 1024px the sections move into a drawer behind a menu button (OPEN-QUESTIONS P6-3), so the bar
 * is one row at every width and stays in view while the page scrolls.
 */

export type AppNavProps = ComponentProps<'header'>

/** The bar at the top of every page. Put a SkipLink before it. */
export function AppNav({ className, ...props }: AppNavProps): ReactElement {
  return (
    <header
      data-slot="app-nav"
      className={cn(
        'sticky top-4 z-40 flex items-center justify-between gap-4 rounded-full bg-card px-4 py-2 text-card-foreground shadow-card lg:px-6',
        '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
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

/** The main sections: a NavigationMenu. Below 1024px it is hidden, and AppNavMenu holds them. */
export function AppNavLinks({ className, ...props }: AppNavLinksProps): ReactElement {
  return <div data-slot="app-nav-links" className={cn('flex min-w-0 justify-center max-lg:hidden', className)} {...props} />
}

export type AppNavActionsProps = ComponentProps<'div'>

/** Language select, sign-in, the one primary action, and AppNavMenu at the end. */
export function AppNavActions({ className, ...props }: AppNavActionsProps): ReactElement {
  return <div data-slot="app-nav-actions" className={cn('flex shrink-0 items-center gap-2', className)} {...props} />
}

export type AppNavMenuProps = {
  /** The same sections as in AppNavLinks, and whatever else has no room in the bar. */
  children: ReactNode
}

/** The menu button below 1024px, and the drawer it opens. Following a link closes the drawer. */
export function AppNavMenu({ children }: AppNavMenuProps): ReactElement {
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
      swipeDirection="right"
      open={open}
      onOpenChange={(next) => {
        followed.current = false
        setOpen(next)
      }}
    >
      <DrawerTrigger render={<IconButton aria-label={t('appNav.menu')} className="lg:hidden" />}>
        <Menu aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth />
      </DrawerTrigger>
      {/* After a link, focus belongs to the new page and not to the menu button. */}
      <DrawerContent data-slot="app-nav-menu" onClick={follow} finalFocus={() => !followed.current}>
        <div className="flex items-center justify-between gap-4">
          <DrawerTitle>{t('appNav.menu')}</DrawerTitle>
          <DrawerClose render={<IconButton aria-label={t('appNav.close')} />}>
            <X aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth />
          </DrawerClose>
        </div>
        {children}
      </DrawerContent>
    </Drawer>
  )
}
