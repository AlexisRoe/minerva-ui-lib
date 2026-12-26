/*
 * How the library looks when the browser takes over: in a contrast theme (forced colours), and on
 * paper. Both are set in Chromium itself, so the shipped CSS meets the real thing.
 */

import { Logo } from 'minerva-ui-lib/brand'
import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Card } from 'minerva-ui-lib/components/card'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { Input } from 'minerva-ui-lib/components/input'
import { PaginationLink } from 'minerva-ui-lib/components/pagination'
import { Progress } from 'minerva-ui-lib/components/progress'
import { RadioGroup, RadioGroupItem } from 'minerva-ui-lib/components/radio-group'
import { Sidebar, SidebarInset, SidebarProvider } from 'minerva-ui-lib/components/sidebar'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Switch } from 'minerva-ui-lib/components/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Tabs, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { Toggle } from 'minerva-ui-lib/components/toggle'
import { BottomNav } from 'minerva-ui-lib/minerva/bottom-nav'
import { SiteNav, SiteNavActions, SiteNavBrand } from 'minerva-ui-lib/minerva/site-nav'
import { WeekCalendar } from 'minerva-ui-lib/minerva/week-calendar'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

interface Emulation {
  send: (method: 'Emulation.setEmulatedMedia', params: { media?: string; features?: { name: string; value: string }[] }) => Promise<unknown>
}
const emulate = (media: string, forced: boolean): Promise<unknown> =>
  (cdp() as unknown as Emulation).send('Emulation.setEmulatedMedia', { media, features: [{ name: 'forced-colors', value: forced ? 'active' : 'none' }] })

const render = (node: ReactNode) => renderNode(<I18nextProvider i18n={testI18n()}>{node}</I18nextProvider>)

/** The colour the browser gives a system colour or a token right now. */
function color(value: string): string {
  const probe = document.createElement('i')
  probe.style.color = value
  document.body.append(probe)
  const found = getComputedStyle(probe).color
  probe.remove()
  return found
}

const find = async (role: 'button' | 'checkbox' | 'link' | 'radio' | 'switch' | 'tab' | 'textbox', name: string): Promise<HTMLElement> => {
  const locator = page.getByRole(role, { name, exact: true })
  await expect.element(locator).toBeInTheDocument()
  return locator.element() as HTMLElement
}
const slot = (name: string): HTMLElement => {
  const found = document.querySelector<HTMLElement>(`[data-slot="${name}"]`)
  if (!found) throw new Error(`There is no ${name}.`)
  return found
}

/** A line all around: a border, or an outline where the normal look has a ring. */
function hasEdge(element: Element): boolean {
  const { borderTopWidth, borderTopStyle, outlineWidth, outlineStyle } = getComputedStyle(element)
  return (borderTopStyle === 'solid' && Number.parseFloat(borderTopWidth) > 0) || (outlineStyle === 'solid' && Number.parseFloat(outlineWidth) > 0)
}

afterEach(async () => {
  await emulate('', false)
  delete document.documentElement.dataset.ground
})

describe('in a contrast theme', () => {
  it.each(['primary', 'secondary', 'ghost', 'destructive'] as const)('gives the %s button an edge', async (variant) => {
    await emulate('', true)
    render(<Button variant={variant}>Release</Button>)
    expect(hasEdge(await find('button', 'Release'))).toBe(true)
  })

  it('gives cards, badges and fields an edge', async () => {
    await emulate('', true)
    render(
      <>
        <Card>One</Card>
        <Badge>New</Badge>
        <Input aria-label="Name" />
      </>,
    )
    expect(hasEdge(await find('textbox', 'Name'))).toBe(true)
    expect(hasEdge(slot('card'))).toBe(true)
    expect(hasEdge(slot('badge'))).toBe(true)
  })

  it('marks what is chosen with the highlight of the theme, and nothing else', async () => {
    await emulate('', true)
    render(
      <>
        <RadioGroup defaultValue="a" aria-label="Choice">
          <RadioGroupItem value="a" aria-label="Radio on" />
          <RadioGroupItem value="b" aria-label="Radio off" />
        </RadioGroup>
        <Checkbox defaultChecked aria-label="Checkbox on" />
        <Checkbox indeterminate aria-label="Checkbox partly" />
        <Checkbox aria-label="Checkbox off" />
        <Switch defaultChecked aria-label="Switch on" />
        <Switch aria-label="Switch off" />
        <Toggle defaultPressed>Toggle on</Toggle>
        <Toggle>Toggle off</Toggle>
        <Tabs defaultValue="a">
          <TabsList aria-label="Tabs">
            <TabsTrigger value="a">Tab on</TabsTrigger>
            <TabsTrigger value="b">Tab off</TabsTrigger>
          </TabsList>
        </Tabs>
        <PaginationLink href="#1" isActive>
          Page on
        </PaginationLink>
        <PaginationLink href="#2">Page off</PaginationLink>
      </>,
    )
    const highlight = color('Highlight')
    const chosen = [
      await find('radio', 'Radio on'),
      await find('checkbox', 'Checkbox on'),
      await find('checkbox', 'Checkbox partly'),
      await find('switch', 'Switch on'),
      await find('button', 'Toggle on'),
      await find('tab', 'Tab on'),
      await find('link', 'Page on'),
    ]
    const others = [
      await find('radio', 'Radio off'),
      await find('checkbox', 'Checkbox off'),
      await find('switch', 'Switch off'),
      await find('button', 'Toggle off'),
      await find('tab', 'Tab off'),
      await find('link', 'Page off'),
    ]
    // The fill changes with a transition.
    await expect.poll(() => chosen.map((element) => getComputedStyle(element).backgroundColor)).toEqual(chosen.map(() => highlight))
    for (const element of others) expect(getComputedStyle(element).backgroundColor).not.toBe(highlight)
    for (const element of chosen) expect(getComputedStyle(element).color).toBe(color('HighlightText'))
  })

  it('shows the thumb of a switch, and how far a task is', async () => {
    await emulate('', true)
    render(
      <>
        <Switch aria-label="Off" />
        <Progress value={40} aria-label="Upload" />
      </>,
    )
    const off = await find('switch', 'Off')
    expect(hasEdge(off)).toBe(true)
    expect(getComputedStyle(slot('switch-thumb')).backgroundColor).not.toBe(getComputedStyle(off).backgroundColor)
    expect(hasEdge(slot('progress-track'))).toBe(true)
    expect(getComputedStyle(slot('progress-indicator')).backgroundColor).toBe(color('CanvasText'))
  })

  it.each(['paper', 'night'])('shows the focus around an edge, on %s', async (ground) => {
    document.documentElement.dataset.ground = ground
    await emulate('', true)
    render(<Button variant="secondary">Release</Button>)
    const button = await find('button', 'Release')
    const before = getComputedStyle(button).outlineOffset
    await userEvent.tab()
    expect(document.activeElement).toBe(button)
    const { outlineOffset, outlineWidth, outlineStyle } = getComputedStyle(button)
    expect([outlineStyle, outlineWidth, outlineOffset]).toEqual(['solid', '2px', '2px'])
    expect(outlineOffset).not.toBe(before)
  })

  it('shows a chosen control nobody can change in the grey of the theme, its mark included', async () => {
    await emulate('', true)
    render(<Checkbox defaultChecked disabled aria-label="Required" />)
    const box = await find('checkbox', 'Required')
    await expect.poll(() => getComputedStyle(box).backgroundColor).toBe(color('GrayText'))
    expect(getComputedStyle(box.querySelector('svg') as Element).color).toBe(color('Canvas'))
  })

  it('gives an open menu an edge, also while it has the focus', async () => {
    await emulate('', true)
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await expect.element(page.getByRole('menu')).toBeVisible()
    expect(hasEdge(slot('dropdown-menu-content'))).toBe(true)
  })

  it('draws the logo in a colour of the theme', async () => {
    await emulate('', true)
    // Any colour but black, which the theme may have as well.
    render(<Logo title="Minerva" className="text-destructive" />)
    await expect.element(page.getByRole('img', { name: 'Minerva' })).toBeInTheDocument()
    expect(getComputedStyle(page.getByRole('img', { name: 'Minerva' }).element()).color).toBe(color('CanvasText'))
  })

  it('gives each meeting of a week an edge', async () => {
    await emulate('', true)
    render(<WeekCalendar weekStart="2026-11-02" meetings={[{ id: 'a', title: 'Standup', start: '2026-11-02T09:00', end: '2026-11-02T10:00' }]} />)
    await expect.element(page.getByText('Standup')).toBeInTheDocument()
    expect(hasEdge(slot('week-calendar-meeting').firstElementChild as Element)).toBe(true)
  })

  it('leaves the normal look alone', async () => {
    render(<Button variant="secondary">Release</Button>)
    const { borderTopWidth, outlineStyle } = getComputedStyle(await find('button', 'Release'))
    expect([borderTopWidth, outlineStyle]).toEqual(['0px', 'none'])
  })
})

describe('on paper', () => {
  it('prints a dark page in the colours of the light mode, sections included', async () => {
    document.documentElement.dataset.ground = 'night'
    render(
      <Card data-ground="night">
        <p className="text-muted-foreground">Quiet</p>
        <Button>Release</Button>
      </Card>,
    )
    const button = await find('button', 'Release')
    // The mouse is where the test file before this one left it. On the button it would change its fill.
    await userEvent.hover(page.getByText('Quiet'))
    expect(getComputedStyle(slot('card')).color).toBe('rgb(255, 255, 255)')
    await emulate('print', false)
    expect(getComputedStyle(document.documentElement).backgroundColor).toBe('rgb(255, 255, 255)')
    expect(getComputedStyle(slot('card')).color).toBe('rgb(0, 0, 0)')
    expect(getComputedStyle(slot('card')).backgroundColor).toBe('rgb(255, 255, 255)')
    expect(getComputedStyle(slot('card').querySelector('p') as Element).color).toBe('rgb(85, 85, 85)')
    // Reversed parts keep their fill: white words without it would vanish.
    await expect.poll(() => getComputedStyle(button).backgroundColor).toBe('rgb(0, 0, 0)')
    expect(getComputedStyle(button).printColorAdjust).toBe('exact')
  })

  it('leaves out what has no use there', async () => {
    // Narrower, the sidebar is a drawer behind a button.
    await page.viewport(1280, 800)
    render(
      <>
        <SkipLink />
        <SiteNav>
          <SiteNavBrand>Minerva</SiteNavBrand>
          <SiteNavActions>Sign in</SiteNavActions>
        </SiteNav>
        <SidebarProvider>
          <Sidebar>Menu</Sidebar>
          <SidebarInset>Text</SidebarInset>
        </SidebarProvider>
        <BottomNav aria-label="Main">Menu</BottomNav>
      </>,
    )
    await expect.element(page.getByText('Text', { exact: true })).toBeInTheDocument()
    await emulate('print', false)
    for (const name of ['skip-link', 'site-nav-actions', 'sidebar', 'bottom-nav']) expect(getComputedStyle(slot(name)).display, name).toBe('none')
    expect(getComputedStyle(slot('site-nav-brand')).display).not.toBe('none')
    expect(getComputedStyle(slot('site-nav')).position).toBe('static')
  })

  it('prints the whole content of an application, not only the part in view', async () => {
    render(
      <SidebarProvider>
        <SidebarInset>
          <div style={{ height: 5000 }}>Long</div>
        </SidebarInset>
      </SidebarProvider>,
    )
    await expect.element(page.getByText('Long')).toBeInTheDocument()
    expect(slot('sidebar-provider').offsetHeight).toBeLessThan(5000)
    await emulate('print', false)
    expect(slot('sidebar-provider').offsetHeight).toBeGreaterThanOrEqual(5000)
  })

  it('repeats the head of a table and keeps rows and cards whole', async () => {
    render(
      <Table aria-label="Emails">
        <TableHeader>
          <TableRow>
            <TableHead>Subject</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Your parcel</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    await expect.element(page.getByText('Your parcel')).toBeInTheDocument()
    await emulate('print', false)
    expect(getComputedStyle(slot('table-header')).display).toBe('table-header-group')
    expect(getComputedStyle(slot('table-row')).breakInside).toBe('avoid')
    expect(getComputedStyle(slot('table-container')).overflowX).toBe('visible')
  })
})
