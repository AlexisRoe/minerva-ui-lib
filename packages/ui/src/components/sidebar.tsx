import { ChevronDown, Menu, PanelLeft } from 'lucide-react'
import { type ComponentProps, createContext, type MouseEvent, type ReactElement, type ReactNode, use, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMediaQuery } from '../hooks/use-media-query.ts'
import { cn } from '../lib/cn.ts'
import { turned } from '../lib/direction.ts'
import { localeOf } from '../lib/locale.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible.tsx'
import { Drawer, DrawerContent, DrawerTitle } from './drawer.tsx'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from './dropdown-menu.tsx'
import { IconButton } from './icon-button.tsx'
import { Separator, type SeparatorProps } from './separator.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.tsx'

/*
 * Adapted from shadcn's base-nova Sidebar (shadcn 4.24.1), in its `inset` look: the navigation stands on
 * the ground, and the content stands beside it, behind a line. Changes from shadcn:
 * - It writes no cookie. The app keeps the choice, if it wants to, with `open` and `onOpenChange`.
 * - No Ctrl+B: in a text field that means bold.
 * - Without `open` the window decides: open from 1024px, a rail of icons from 768px, a drawer below.
 * - SidebarMenuGroup is the second level. It opens in place, and in a menu beside the rail, where
 *   shadcn hides the second level.
 * - Links go through SafeLink's check (spec 8.2), and `aria-current` marks the page.
 * - A count and a badge are props of the entry, where shadcn has SidebarMenuBadge beside it. So they
 *   belong to the name of the link, and the tooltip of the rail has them too.
 */

/** What `useSidebar` tells about the sidebar. */
interface SidebarState {
  /** Below 768px. The sidebar is a drawer. */
  isMobile: boolean
  /** Only the icons show. Never on a phone. */
  rail: boolean
  /** Opens or collapses the sidebar, and opens the drawer on a phone. */
  toggle: () => void
}

/** What the parts share: the state, and the drawer on a phone. */
interface SidebarContextValue extends SidebarState {
  /** Whether the drawer is open. Always `false` on wider windows. */
  drawerOpen: boolean
  /** Opens or closes the drawer. */
  setDrawerOpen: (open: boolean) => void
}

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined)

function useSidebarContext(): SidebarContextValue {
  const context = use(SidebarContext)
  if (!context) throw new Error('The parts of a Sidebar must be inside a SidebarProvider. See docs/components/sidebar.md.')
  return context
}

/**
 * The state of the sidebar, for a logo that fits the rail or a control of your own. Works only in a
 * component inside `SidebarProvider`.
 */
export function useSidebar(): SidebarState {
  const { isMobile, rail, toggle } = useSidebarContext()
  return { isMobile, rail, toggle }
}

/** Every prop of `<div>`, and these. */
export type SidebarProviderProps = ComponentProps<'div'> & {
  /** Whether it starts open, when the sidebar keeps track itself. Without it, the width of the window decides. */
  defaultOpen?: boolean | undefined
  /** Whether it is open, when your app decides, for example to keep the choice of the user. Needs `onOpenChange`. Phones ignore it. */
  open?: boolean | undefined
  /** Called when people open or collapse it. Not for the drawer on a phone. */
  onOpenChange?: ((open: boolean) => void) | undefined
}

/**
 * The frame of the app, as high as the window: a `Sidebar`, and a `SidebarInset` beside it. Every other part goes inside.
 * @renders `<div>`
 */
export function SidebarProvider({ defaultOpen, open: openProp, onOpenChange, className, ...props }: SidebarProviderProps): ReactElement {
  const wide = useMediaQuery('(min-width: 64rem)')
  const isMobile = !useMediaQuery('(min-width: 48rem)')
  const [chosen, setChosen] = useState(defaultOpen)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const open = openProp ?? chosen ?? wide

  const context = useMemo(
    () => ({
      isMobile,
      rail: !isMobile && !open,
      drawerOpen: isMobile && drawerOpen,
      setDrawerOpen,
      toggle: () => {
        if (isMobile) return setDrawerOpen((before) => !before)
        setChosen(!open)
        onOpenChange?.(!open)
      },
    }),
    [isMobile, open, drawerOpen, onOpenChange],
  )

  return (
    <SidebarContext value={context}>
      <div data-slot="sidebar-provider" className={cn('flex h-svh w-full flex-col bg-background text-foreground md:flex-row', className)} {...props} />
    </SidebarContext>
  )
}

/** Every prop of `<div>`. */
export type SidebarProps = ComponentProps<'div'>

/**
 * The column at the start, 240px wide, or 64px as a rail of icons. On a phone it is a drawer.
 * @renders `<div>`, or a `Drawer`
 */
export function Sidebar({ className, children, ...props }: SidebarProps): ReactElement {
  const { t } = useTranslation('ui')
  const { isMobile, rail, drawerOpen, setDrawerOpen } = useSidebarContext()
  const followed = useRef(false)

  if (isMobile) {
    return (
      <Drawer
        swipeDirection="start"
        open={drawerOpen}
        onOpenChange={(next) => {
          followed.current = false
          setDrawerOpen(next)
        }}
      >
        <DrawerContent
          data-slot="sidebar-drawer"
          onClick={(event: MouseEvent) => {
            if (!(event.target instanceof Element && event.target.closest('a'))) return
            followed.current = true
            setDrawerOpen(false)
          }}
          // After a link, focus belongs to the new page and not to the menu button.
          finalFocus={() => !followed.current}
        >
          <DrawerTitle>{t('sidebar.menu')}</DrawerTitle>
          {children}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <div
      data-slot="sidebar"
      data-state={rail ? 'collapsed' : 'expanded'}
      className={cn(
        'flex shrink-0 flex-col gap-4 overflow-x-hidden overflow-y-auto border-e border-border p-3 pt-4 transition-[width] duration-200',
        rail ? 'w-16' : 'w-60',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/** Every prop of `<div>`. */
export type SidebarHeaderProps = ComponentProps<'div'>

/**
 * The logo and the `SidebarTrigger`. Not in the drawer, which has its own title.
 * @renders `<div>`
 */
export function SidebarHeader({ className, ...props }: SidebarHeaderProps): ReactElement | null {
  const { isMobile, rail } = useSidebarContext()
  if (isMobile) return null
  return <div data-slot="sidebar-header" className={cn('flex items-center gap-2', rail ? 'flex-col' : 'justify-between ps-3', className)} {...props} />
}

/** Every prop of `<header>`. */
export type SidebarTopBarProps = ComponentProps<'header'>

/**
 * The logo and the `SidebarTrigger` above the content on a phone. Only there below 768px.
 * @renders `<header>`
 */
export function SidebarTopBar({ className, ...props }: SidebarTopBarProps): ReactElement | null {
  const { isMobile } = useSidebarContext()
  if (!isMobile) return null
  return (
    <header
      data-slot="sidebar-top-bar"
      className={cn('flex shrink-0 items-center justify-between gap-4 border-b border-border px-4 py-2', className)}
      {...props}
    />
  )
}

/**
 * Opens and collapses the sidebar, or opens the drawer on a phone. It names itself: "Menu", "Open
 * the sidebar" or "Collapse the sidebar".
 * @renders `<button>`
 */
export function SidebarTrigger({
  className,
}: {
  /** Layout only, such as `ml-auto`. */
  className?: string | undefined
}): ReactElement {
  const { t } = useTranslation('ui')
  const { isMobile, rail, toggle } = useSidebarContext()
  const Drawing = isMobile ? Menu : PanelLeft
  return (
    <IconButton
      data-slot="sidebar-trigger"
      aria-label={isMobile ? t('sidebar.menu') : rail ? t('sidebar.expand') : t('sidebar.collapse')}
      aria-haspopup={isMobile ? 'dialog' : undefined}
      className={cn(className)}
      onClick={toggle}
    >
      <Drawing aria-hidden="true" strokeWidth={2} absoluteStrokeWidth className={turned} />
    </IconButton>
  )
}

/** Every prop of `<nav>`. */
export type SidebarContentProps = ComponentProps<'nav'>

/**
 * The navigation: lists of links. Named "Main" unless you set `aria-label`.
 * @renders `<nav>`
 */
export function SidebarContent({ className, ...props }: SidebarContentProps): ReactElement {
  const { t } = useTranslation('ui')
  return <nav data-slot="sidebar-content" aria-label={t('sidebar.label')} className={cn('flex flex-1 flex-col gap-3', className)} {...props} />
}

/** Every prop of `<div>`. */
export type SidebarFooterProps = ComponentProps<'div'>

/**
 * Stays at the bottom, such as the settings. Put it inside `SidebarContent` when it holds links.
 * @renders `<div>`
 */
export function SidebarFooter({ className, ...props }: SidebarFooterProps): ReactElement {
  return <div data-slot="sidebar-footer" className={cn('mt-auto', className)} {...props} />
}

/** The props of `Separator`. */
export type SidebarSeparatorProps = SeparatorProps

/**
 * A line between two `SidebarMenu`s.
 * @renders a line
 */
export function SidebarSeparator(props: SidebarSeparatorProps): ReactElement {
  return <Separator data-slot="sidebar-separator" {...props} />
}

/** Every prop of `<ul>`. */
export type SidebarMenuProps = ComponentProps<'ul'>

/**
 * A list of entries.
 * @renders `<ul>`
 */
export function SidebarMenu({ className, ...props }: SidebarMenuProps): ReactElement {
  return <ul data-slot="sidebar-menu" className={cn('flex min-w-0 list-none flex-col gap-1', className)} {...props} />
}

/** Every prop of `<li>`. */
export type SidebarMenuItemProps = ComponentProps<'li'>

/**
 * One entry: a `SidebarMenuButton` or a `SidebarMenuGroup`.
 * @renders `<li>`
 */
export function SidebarMenuItem(props: SidebarMenuItemProps): ReactElement {
  return <li data-slot="sidebar-menu-item" {...props} />
}

const row = cn(
  'relative flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start text-foreground no-underline select-none pointer-coarse:min-h-11',
  'font-body text-label font-normal transition-colors duration-120 hover:bg-accent',
  'in-data-[ground=dark]:focus-visible:shadow-focus-ring-night',
  '[&_svg]:pointer-events-none [&_svg]:shrink-0',
)
const inRail = 'justify-center px-0'
/** The bar and the heavier label mark the page, as well as the fill and aria-current. */
const marked = cn('bg-foreground font-bold text-background hover:bg-foreground')

/** What an entry says beside its words. */
interface Extras {
  /**
   * How many there are, such as open reports. Stands right after the words, in the notation of the language: 1204 is
   * "1,204" in English. `0` shows; left out, nothing shows.
   */
  count?: number | undefined
  /**
   * A `Badge` with a word, such as "Risk" or "New", at the end of the row. Always with a word: a colour alone says
   * nothing to many people. Screen readers read it last, and the tooltip in the rail has it too.
   */
  badge?: ReactNode | undefined
}

const shows = (badge: ReactNode): boolean => badge !== undefined && badge !== null && badge !== '' && typeof badge !== 'boolean'
/** Without a count and a badge, an entry holds its words alone. */
const hasExtras = ({ count, badge }: Extras): boolean => Number.isFinite(count) || shows(badge)

/**
 * Heard as a pause between the parts of an entry, never seen. Not `sr-only`: that is a box of its own, and browsers
 * put a space before it, so the name would be "Headers , 31".
 */
const pause = <span className="text-[0px] leading-none">, </span>

/**
 * Words, count and badge, the same in the row, in the menu beside the rail and in the tooltip.
 * `reversed` says that the ground is `foreground`. The badge then gets a plate in the colour of the
 * page, because `outline` has no fill of its own and `default` has the same one.
 */
function EntryParts({
  count,
  badge,
  reversed,
  cut = true,
  className,
  children,
}: Extras & { reversed: boolean; cut?: boolean; className?: string | undefined; children: ReactNode }): ReactElement {
  const { i18n } = useTranslation('ui')
  const counted = Number.isFinite(count)
  const badged = shows(badge)
  return (
    <span className={cn('flex min-w-0 flex-1 items-center gap-2', className)}>
      <span data-slot="sidebar-menu-words" className={cn('min-w-0', cut && 'truncate')}>
        {children}
        {pause}
      </span>
      {counted && (
        <span data-slot="sidebar-menu-count" className="shrink-0 font-mono text-mono font-normal tabular-nums">
          {new Intl.NumberFormat(localeOf(i18n.language)).format(count as number)}
          {badged && pause}
        </span>
      )}
      {badged && (
        <span data-slot="sidebar-menu-badge" className={cn('ms-auto flex shrink-0', reversed && 'bg-background p-px text-foreground')}>
          {badge}
        </span>
      )}
    </span>
  )
}

/** Every prop of `SafeLink`, and these. */
export type SidebarMenuButtonProps = SafeLinkProps &
  Extras & {
    /** An icon at 20px. It is all that shows in the rail. */
    icon: ReactNode
    /**
     * Marks the page people are on.
     * @default false
     */
    active?: boolean | undefined
  }

/**
 * A link to a page. In the rail its label is a tooltip. The target is checked, as in `Link`.
 * @renders `<a>`
 */
export function SidebarMenuButton({ icon, active = false, count, badge, className, children, ...props }: SidebarMenuButtonProps): ReactElement {
  const { rail } = useSidebarContext()
  const extras = { count, badge }
  const more = hasExtras(extras)
  const link = (
    <SafeLink
      data-slot="sidebar-menu-button"
      aria-current={active ? 'page' : undefined}
      className={cn(row, active && marked, rail && inRail, className)}
      {...props}
    >
      {icon}
      {more ? (
        <EntryParts {...extras} reversed={active} className={rail ? 'sr-only' : undefined}>
          {children}
        </EntryParts>
      ) : (
        <span className={rail ? 'sr-only' : 'min-w-0 flex-1 truncate'}>{children}</span>
      )}
    </SafeLink>
  )
  if (!rail) return link
  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="inline-end">
        {more ? (
          <EntryParts {...extras} reversed cut={false}>
            {children}
          </EntryParts>
        ) : (
          children
        )}
      </TooltipContent>
    </Tooltip>
  )
}

const MenuContext = createContext(false)

/** What the entry shows, and the links inside. */
export type SidebarMenuGroupProps = {
  /** An icon at 20px. It is all that shows in the rail. */
  icon: ReactNode
  /** The words beside the icon. In the rail they are its name and tooltip. */
  label: string
  /**
   * Says that the page people are on is in this group. It then starts open.
   * @default false
   */
  active?: boolean | undefined
  /** The links of the second level, each a `SidebarMenuSubButton`. */
  children: ReactNode
}

/**
 * An entry with a second level. It opens in place, or as a menu beside the rail.
 * @renders a button and its list
 */
export function SidebarMenuGroup({ icon, label, active = false, children }: SidebarMenuGroupProps): ReactElement {
  const { rail } = useSidebarContext()
  const [open, setOpen] = useState<boolean>()

  if (rail) {
    return (
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger render={<DropdownMenuTrigger data-slot="sidebar-menu-group" aria-label={label} className={cn(row, active && marked, inRail)} />}>
            {icon}
          </TooltipTrigger>
          <TooltipContent side="inline-end">{label}</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="inline-end" sideOffset={12}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>{label}</DropdownMenuLabel>
            <MenuContext value={true}>{children}</MenuContext>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <Collapsible variant="plain" open={open ?? active} onOpenChange={setOpen}>
      <CollapsibleTrigger data-slot="sidebar-menu-group" className={cn(row, 'group/level', active && 'font-bold')}>
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronDown
          strokeWidth={2}
          absoluteStrokeWidth
          aria-hidden="true"
          className="size-4 transition-[rotate] duration-200 group-data-panel-open/level:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul data-slot="sidebar-menu-sub" className="flex list-none flex-col gap-1 ps-8">
          {children}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Every prop of `SafeLink`, and these. */
export type SidebarMenuSubButtonProps = SafeLinkProps &
  Extras & {
    /**
     * Marks the page people are on.
     * @default false
     */
    active?: boolean | undefined
  }

/**
 * A link in the second level. It brings its own list item.
 * @renders `<a>`
 */
export function SidebarMenuSubButton({ active = false, count, badge, className, children, ...props }: SidebarMenuSubButtonProps): ReactElement {
  const inMenu = use(MenuContext)
  const current = active ? ('page' as const) : undefined
  const extras = { count, badge }
  const content = hasExtras(extras) ? (
    // In the menu the current entry is bold, not reversed.
    <EntryParts {...extras} reversed={active && !inMenu}>
      {children}
    </EntryParts>
  ) : (
    children
  )
  if (inMenu) {
    return (
      <DropdownMenuItem
        className={cn(active && 'font-bold', className)}
        render={
          <SafeLink data-slot="sidebar-menu-sub-button" aria-current={current} className="no-underline" {...props}>
            {content}
          </SafeLink>
        }
      />
    )
  }
  return (
    <li>
      <SafeLink data-slot="sidebar-menu-sub-button" aria-current={current} className={cn(row, active && marked, className)} {...props}>
        {content}
      </SafeLink>
    </li>
  )
}

/** Every prop of `<main>`. */
export type SidebarInsetProps = ComponentProps<'main'>

/**
 * The content of the page, beside the line of the `Sidebar`. It scrolls by itself, and the
 * `SkipLink` leads to it.
 * @renders `<main id="main">`
 */
export function SidebarInset({ className, id = 'main', ...props }: SidebarInsetProps): ReactElement {
  return (
    <div data-slot="sidebar-inset-frame" className="flex min-h-0 min-w-0 flex-1">
      <main
        data-slot="sidebar-inset"
        id={id}
        tabIndex={-1}
        className={cn('min-w-0 flex-1 overflow-y-auto bg-card [--behind:var(--card)] text-card-foreground outline-none', className)}
        {...props}
      />
    </div>
  )
}
