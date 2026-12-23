/*
 * A desktop application: navigation left, content right, a small space all around. An example, not a
 * library component (see README.md).
 *
 * From 1024px the sidebar is open, from 768px it is a rail of icons, and the button switches between
 * the two. Below 768px it is a drawer behind a menu button. The second level opens in place while the
 * sidebar is open, and in a menu beside the rail.
 */
import { ChevronDown, type LucideIcon, PanelLeft } from 'lucide-react'
import { Logo } from 'minerva-ui-lib/brand'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from 'minerva-ui-lib/components/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from 'minerva-ui-lib/components/dropdown-menu'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Link } from 'minerva-ui-lib/components/link'
import { Separator } from 'minerva-ui-lib/components/separator'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Tooltip, TooltipContent, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
import { MenuIcon, XIcon } from 'minerva-ui-lib/icons'
import { type MouseEvent, type ReactElement, type ReactNode, useState } from 'react'
import { Line, useMediaQuery } from './parts.tsx'

export interface NavPage {
  label: string
  href: string
}

export interface NavEntry extends NavPage {
  icon: LucideIcon
  /** The second level. */
  pages?: readonly NavPage[]
}

interface NavigationProps {
  /** Groups of entries, with a line between them. */
  groups: readonly (readonly NavEntry[])[]
  /** At the bottom, such as the settings. */
  footer?: readonly NavEntry[]
  current: string
  /** An app gives this to its router. */
  onNavigate: (href: string) => void
}

const row =
  'relative flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left font-body text-label font-light text-foreground no-underline transition-colors duration-120 hover:bg-(--secondary-on-card) pointer-coarse:min-h-11'
/** The page is marked by a bar and a heavier label, not by the fill alone. */
const active =
  "bg-(--secondary-on-card) font-medium before:absolute before:inset-y-2 before:-left-2 before:w-1 before:rounded-r-sm before:bg-foreground before:content-['']"

const holds = (entry: NavEntry, current: string): boolean => entry.href === current || (entry.pages?.some(({ href }) => href === current) ?? false)

/** Open while the current page is in it, until somebody opens or closes it. */
function SecondLevel({ icon, label, inside, children }: { icon: ReactNode; label: string; inside: boolean; children: ReactNode }): ReactElement {
  const [open, setOpen] = useState<boolean>()
  return (
    <Collapsible open={open ?? inside} onOpenChange={setOpen}>
      <CollapsibleTrigger className={`${row} group/level ${inside ? 'font-medium' : ''}`}>
        {icon}
        <span className="min-w-0 flex-1">{label}</span>
        <Line icon={ChevronDown} className="transition-[rotate] duration-200 group-data-panel-open/level:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="flex list-none flex-col gap-1 pt-1 pl-8">{children}</ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

function Navigation({ groups, footer = [], current, onNavigate, rail = false }: NavigationProps & { rail?: boolean }): ReactElement {
  const follow = (href: string) => (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    onNavigate(href)
  }

  function page({ label, href }: NavPage, className: string, children?: ReactNode): ReactElement {
    const here = href === current
    return (
      <Link href={href} onClick={follow(href)} aria-current={here ? 'page' : undefined} className={`${row} ${className} ${here ? active : ''}`}>
        {children ?? label}
      </Link>
    )
  }

  function entry(item: NavEntry): ReactElement {
    const icon = <Line icon={item.icon} size={20} />
    const inside = holds(item, current)

    if (rail && item.pages) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={item.label} title={item.label} className={`${row} justify-center px-0 ${inside ? active : ''}`}>
            {icon}
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" sideOffset={12}>
            <DropdownMenuGroup>
              <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
              {item.pages.map(({ label, href }) => (
                <DropdownMenuItem
                  key={href}
                  render={<Link href={href} className="no-underline" />}
                  aria-current={href === current ? 'page' : undefined}
                  onClick={follow(href)}
                >
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
    if (rail) {
      return (
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={inside ? 'page' : undefined}
                className={`${row} justify-center px-0 ${inside ? active : ''}`}
              />
            }
            onClick={follow(item.href)}
          >
            {icon}
          </TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      )
    }
    if (item.pages) {
      return (
        <SecondLevel icon={icon} label={item.label} inside={inside}>
          {item.pages.map((second) => (
            <li key={second.href}>{page(second, '')}</li>
          ))}
        </SecondLevel>
      )
    }
    return page(
      item,
      '',
      <>
        {icon}
        {item.label}
      </>,
    )
  }

  const list = (entries: readonly NavEntry[]): ReactElement => (
    <ul className="flex list-none flex-col gap-1">
      {entries.map((item) => (
        <li key={item.href}>{entry(item)}</li>
      ))}
    </ul>
  )

  return (
    <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-3">
      {groups.map((entries, index) => (
        <div key={entries[0]?.href} className="flex flex-col gap-3">
          {index > 0 && <Separator />}
          {list(entries)}
        </div>
      ))}
      <div className="mt-auto">{list(footer)}</div>
    </nav>
  )
}

export type AppShellProps = NavigationProps & {
  /** Starts as a rail or open. Without it the width of the window decides. */
  defaultCollapsed?: boolean
  children: ReactNode
}

export function AppShell({ defaultCollapsed, children, ...navigation }: AppShellProps): ReactElement {
  const wide = useMediaQuery('(min-width: 64rem)')
  const beside = useMediaQuery('(min-width: 48rem)')
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [open, setOpen] = useState(false)
  const rail = collapsed ?? !wide

  return (
    <div className="flex h-svh flex-col bg-background text-foreground md:flex-row">
      <SkipLink />
      {beside ? (
        <div
          data-slot="example-sidebar"
          className={`flex shrink-0 flex-col gap-4 overflow-y-auto p-2 pt-4 transition-[width] duration-200 ${rail ? 'w-16' : 'w-60'}`}
        >
          <div className={`flex items-center gap-2 ${rail ? 'flex-col' : 'justify-between pl-3'}`}>
            <Logo size={24} variant={rail ? 'mark' : 'full'} title="Minerva" />
            <IconButton aria-label={rail ? 'Open the sidebar' : 'Collapse the sidebar'} onClick={() => setCollapsed(!rail)}>
              <Line icon={PanelLeft} />
            </IconButton>
          </div>
          <Navigation {...navigation} rail={rail} />
        </div>
      ) : (
        <header className="flex items-center justify-between px-4 pt-2">
          <Logo size={24} title="Minerva" />
          <Drawer swipeDirection="left" open={open} onOpenChange={setOpen}>
            <DrawerTrigger render={<IconButton aria-label="Menu" />}>
              <MenuIcon />
            </DrawerTrigger>
            <DrawerContent>
              <div className="flex items-center justify-between">
                <DrawerTitle>Menu</DrawerTitle>
                <DrawerClose render={<IconButton aria-label="Close menu" />}>
                  <XIcon />
                </DrawerClose>
              </div>
              <Navigation
                {...navigation}
                onNavigate={(href) => {
                  setOpen(false)
                  navigation.onNavigate(href)
                }}
              />
            </DrawerContent>
          </Drawer>
        </header>
      )}
      {/* The small space all around: 8px, and none twice beside the sidebar. */}
      <div className="flex min-h-0 min-w-0 flex-1 p-2 md:pl-0">
        <main
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 overflow-y-auto rounded-xl bg-card text-card-foreground shadow-card outline-none [--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
