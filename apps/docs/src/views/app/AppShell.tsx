import { Logo } from 'minerva-ui-lib/brand'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuGroup,
  SidebarMenuItem,
  SidebarMenuSubButton,
  SidebarProvider,
  SidebarSeparator,
  SidebarTopBar,
  SidebarTrigger,
  useSidebar,
} from 'minerva-ui-lib/components/sidebar'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Fragment, type MouseEvent, type ReactElement, type ReactNode } from 'react'
import { footer as exampleFooter, groups as exampleGroups, type NavEntry } from './navigation.tsx'

interface AppShellProps {
  current: string
  /** An app gives this to its router. */
  onNavigate: (href: string) => void
  /** Without it the width of the window decides. */
  defaultOpen?: boolean
  /** The entries, in groups with a line between them. */
  groups?: readonly (readonly NavEntry[])[]
  /** The entries at the bottom. */
  footer?: readonly NavEntry[]
  children: ReactNode
}

function Brand(): ReactElement {
  const { rail } = useSidebar()
  return <Logo size={24} variant={rail ? 'mark' : 'full'} title="Minerva" />
}

/** A desktop application: navigation left, content right. */
export function AppShell({ current, onNavigate, defaultOpen, groups = exampleGroups, footer = exampleFooter, children }: AppShellProps): ReactElement {
  const go = (href: string) => ({
    href,
    // A page below, such as one booking, marks the entry it belongs to.
    active: href === current || current.startsWith(`${href}/`),
    onClick: (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      onNavigate(href)
    },
  })

  const list = (entries: readonly NavEntry[]): ReactElement => (
    <SidebarMenu>
      {entries.map(({ label, href, icon, pages }) => (
        <SidebarMenuItem key={href}>
          {pages ? (
            <SidebarMenuGroup icon={icon} label={label} active={pages.some((page) => page.href === current)}>
              {pages.map((page) => (
                <SidebarMenuSubButton key={page.href} {...go(page.href)}>
                  {page.label}
                </SidebarMenuSubButton>
              ))}
            </SidebarMenuGroup>
          ) : (
            <SidebarMenuButton icon={icon} {...go(href)}>
              {label}
            </SidebarMenuButton>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <SkipLink />
      <SidebarTopBar>
        <Brand />
        <SidebarTrigger />
      </SidebarTopBar>
      <Sidebar>
        <SidebarHeader>
          <Brand />
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          {groups.map((entries, index) => (
            <Fragment key={entries[0]?.href}>
              {index > 0 && <SidebarSeparator />}
              {list(entries)}
            </Fragment>
          ))}
          <SidebarFooter>{list(footer)}</SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  )
}
