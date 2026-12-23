/* The navigation and the footer as an app would build them, for the stories, patterns and views. */
import { Logo } from 'minerva-ui-lib/brand'
import { Badge } from 'minerva-ui-lib/components/badge'
import { buttonVariants } from 'minerva-ui-lib/components/button'
import { Link } from 'minerva-ui-lib/components/link'
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from 'minerva-ui-lib/components/navigation-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { AppFooter, AppFooterAside, AppFooterColumn, AppFooterLink, AppFooterList, AppFooterNav, AppFooterTitle } from 'minerva-ui-lib/minerva/app-footer'
import { AppNav, AppNavActions, AppNavBrand, AppNavLinks, AppNavMenu } from 'minerva-ui-lib/minerva/app-nav'
import { ConnectorChip } from 'minerva-ui-lib/minerva/connector-chip'
import type { ReactElement } from 'react'

export const sections = ['Report', 'Inspect', 'Respond', 'Understand', 'Educate', 'Docs'] as const
export type SectionName = (typeof sections)[number]

const languages = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
]

/** The sections, in a row in the bar and in a column in the menu. */
function Sections({ current, column = false }: { current: SectionName | undefined; column?: boolean }): ReactElement {
  return (
    <NavigationMenu className={column ? 'max-w-none flex-none' : undefined}>
      <NavigationMenuList className={column ? 'flex-col items-stretch' : undefined}>
        {sections.map((name) => (
          <NavigationMenuItem key={name}>
            <NavigationMenuLink href={`/${name.toLowerCase()}`} active={name === current}>
              {name}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}

/** On Midnight the one primary button belongs to the suggested action, so `report` leaves this one out. */
export function Navigation({ current, report = true }: { current?: SectionName; report?: boolean }): ReactElement {
  return (
    <AppNav>
      <AppNavBrand>
        <Link href="/" aria-label="Minerva, start page" className="flex min-h-9 items-center">
          {/* On a phone the mark alone leaves room for the action. */}
          <Logo size={24} className="max-sm:hidden" />
          <Logo size={24} variant="mark" className="sm:hidden" />
        </Link>
      </AppNavBrand>
      <AppNavLinks>
        <Sections current={current} />
      </AppNavLinks>
      <AppNavActions>
        <Link href="/sign-in" className={buttonVariants({ variant: 'ghost' }).concat(' no-underline max-lg:hidden')}>
          Sign in
        </Link>
        {report && (
          <Link href="/report" className={buttonVariants().concat(' no-underline')}>
            Report email
          </Link>
        )}
        <AppNavMenu>
          <Sections current={current} column />
          <Link href="/sign-in" className={buttonVariants({ variant: 'secondary' }).concat(' no-underline')}>
            Sign in
          </Link>
        </AppNavMenu>
      </AppNavActions>
    </AppNav>
  )
}

const columns = [
  { title: 'Report', links: ['Outlook add-on', 'How to report'] },
  { title: 'Inspect', links: ['Open inspector', 'Findings explained'] },
  { title: 'Respond', links: ['Quarantine', 'Feedback'] },
  { title: 'Understand', links: ['Team overview', 'Privacy'] },
  { title: 'Educate', links: ['Lessons', 'Security terms'] },
]

const path = (text: string): string => `/${text.toLowerCase().replaceAll(' ', '-')}`

export function Footer(): ReactElement {
  return (
    <AppFooter>
      <AppFooterAside>
        <Logo title="Minerva" />
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">MIT licence</Badge>
          <Badge variant="outline">Version 0.1.0</Badge>
          <Badge variant="secondary">All services running</Badge>
        </div>
        <Select defaultValue="en" items={languages}>
          <SelectTrigger aria-label="Language" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-wrap gap-2.5">
          <ConnectorChip href="/connectors/outlook">Outlook add-on</ConnectorChip>
          <ConnectorChip href="/connectors/exchange">Microsoft Exchange</ConnectorChip>
        </div>
      </AppFooterAside>
      <AppFooterNav>
        {columns.map(({ title, links }) => (
          <AppFooterColumn key={title}>
            <AppFooterTitle>{title}</AppFooterTitle>
            <AppFooterList>
              {links.map((link) => (
                <li key={link}>
                  <AppFooterLink href={path(link)}>{link}</AppFooterLink>
                </li>
              ))}
            </AppFooterList>
          </AppFooterColumn>
        ))}
      </AppFooterNav>
    </AppFooter>
  )
}
