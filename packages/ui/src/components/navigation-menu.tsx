import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'
import { popupClass } from '../lib/overlay.tsx'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/*
 * Adapted from shadcn's base-nova NavigationMenu (shadcn 4.24.1). Base UI opens a panel on hover,
 * click or Enter, and moves one shared popup between the triggers. Changes from shadcn:
 * - Links go through SafeLink's check (spec 8.2).
 * - The popup moves over 200ms, not 350ms, like Drawer and Toast.
 * - No indicator part.
 */

export type NavigationMenuProps = ComponentProps<typeof NavigationMenuPrimitive.Root> & Pick<ComponentProps<typeof NavigationMenuPrimitive.Positioner>, 'align'>

/** The navigation landmark, with the popup its panels open in. Named "Main" unless you set `aria-label`. */
export function NavigationMenu({ align = 'start', className, children, ...props }: NavigationMenuProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      aria-label={t('navigationMenu.label')}
      className={withClassName('relative flex max-w-max flex-1 items-center', className)}
      {...props}
    >
      {children}
      <NavigationMenuPrimitive.Portal>
        <NavigationMenuPrimitive.Positioner
          side="bottom"
          sideOffset={8}
          align={align}
          collisionPadding={8}
          className={cn(
            'isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-200 data-instant:transition-none',
            // Keeps the pointer inside while it crosses the gap to the popup.
            "before:absolute before:inset-x-0 before:-top-2 before:h-2 before:content-['']",
          )}
        >
          <NavigationMenuPrimitive.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              popupClass,
              'relative h-(--popup-height) w-(--popup-width) max-w-(--available-width) outline-none transition-[opacity,scale,width,height] duration-200',
            )}
          >
            <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden rounded-lg" />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </NavigationMenuPrimitive.Portal>
    </NavigationMenuPrimitive.Root>
  )
}

export type NavigationMenuListProps = ComponentProps<typeof NavigationMenuPrimitive.List>

/** The row of links and triggers. Wraps on narrow screens. */
export function NavigationMenuList({ className, ...props }: NavigationMenuListProps): ReactElement {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={withClassName('flex flex-1 list-none flex-wrap items-center gap-1', className)}
      {...props}
    />
  )
}

export type NavigationMenuItemProps = ComponentProps<typeof NavigationMenuPrimitive.Item>

/** One place in the row: a link, or a trigger with its content. */
export function NavigationMenuItem(props: NavigationMenuItemProps): ReactElement {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} />
}

const row = cn(
  'flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-foreground no-underline select-none pointer-coarse:min-h-11',
  'font-body text-label font-light transition-colors duration-120 hover:bg-accent',
  'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
  '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
)

export type NavigationMenuTriggerProps = ComponentProps<typeof NavigationMenuPrimitive.Trigger>

/** Opens the panel of its item. The chevron turns while it is open. */
export function NavigationMenuTrigger({ className, children, ...props }: NavigationMenuTriggerProps): ReactElement {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={withClassName(cn(row, 'group data-popup-open:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50'), className)}
      {...props}
    >
      {children}
      <ChevronDown aria-hidden="true" className="size-3 transition-[rotate] duration-200 group-data-popup-open:rotate-180" />
    </NavigationMenuPrimitive.Trigger>
  )
}

export type NavigationMenuContentProps = ComponentProps<typeof NavigationMenuPrimitive.Content>

/** The panel of one item. Slides in from the side the last one was on. */
export function NavigationMenuContent({ className, ...props }: NavigationMenuContentProps): ReactElement {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={withClassName(
        cn(
          'h-full w-max max-w-[calc(100vw-1rem)] p-1 transition-[opacity,translate] duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0',
          'data-starting-style:data-[activation-direction=left]:-translate-x-1/2',
          'data-starting-style:data-[activation-direction=right]:translate-x-1/2',
          'data-ending-style:data-[activation-direction=left]:translate-x-1/2',
          'data-ending-style:data-[activation-direction=right]:-translate-x-1/2',
        ),
        className,
      )}
      {...props}
    />
  )
}

export type NavigationMenuLinkProps = SafeLinkProps & {
  /** Marks the page people are on. */
  active?: boolean | undefined
  /**
   * Closes the panel when the link is followed. For apps that change pages without a reload.
   * @default true
   */
  closeOnClick?: boolean | undefined
}

/** A link, in the row or in a panel. The target is checked, as in Link. */
export function NavigationMenuLink({ className, href, render, active, closeOnClick = true, ...props }: NavigationMenuLinkProps): ReactElement {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      active={active}
      closeOnClick={closeOnClick}
      // The fill and the heavier label mark the page, as well as aria-current.
      className={cn(row, 'data-active:bg-(--secondary-on-card) data-active:font-medium', className)}
      render={(linkProps) => <SafeLink {...linkProps} href={href} render={render} />}
      {...props}
    />
  )
}
