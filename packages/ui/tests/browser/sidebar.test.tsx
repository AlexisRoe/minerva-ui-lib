/*
 * The count and the badge of an entry with the shipped CSS, in every place an entry can stand. Names are read from
 * Chromium's own accessibility tree, because it also knows what CSS does to them.
 */

import { MinervaProviders } from 'minerva-ui-lib/app'
import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuGroup,
  SidebarMenuItem,
  SidebarMenuSubButton,
  SidebarProvider,
  SidebarTopBar,
  SidebarTrigger,
} from 'minerva-ui-lib/components/sidebar'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render, testI18n } from './render.tsx'

interface Session {
  send(method: 'Emulation.setEmulatedMedia', params: { media: string; features: { name: string; value: string }[] }): Promise<unknown>
  send(method: 'Accessibility.getFullAXTree', params: { frameId?: string }): Promise<{ nodes: AxNode[] }>
  send(method: 'Page.getFrameTree'): Promise<{ frameTree: FrameTree }>
}
interface AxNode {
  ignored: boolean
  role?: { value: string }
  name?: { value: string }
}
interface FrameTree {
  frame: { id: string }
  childFrames?: FrameTree[]
}
const session = (): Session => cdp() as unknown as Session
const forcedColors = (on: boolean): Promise<unknown> =>
  session().send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'forced-colors', value: on ? 'active' : 'none' }] })

/** What Chromium tells a screen reader about the entries: their names, in order. */
async function names(role: 'link' | 'menuitem'): Promise<string[]> {
  const { frameTree } = await session().send('Page.getFrameTree')
  const frames = (tree: FrameTree): string[] => [tree.frame.id, ...(tree.childFrames ?? []).flatMap(frames)]
  const found: string[] = []
  for (const frameId of frames(frameTree)) {
    const { nodes } = await session().send('Accessibility.getFullAXTree', { frameId })
    for (const node of nodes) if (!node.ignored && node.role?.value === role) found.push(node.name?.value ?? '')
  }
  return found
}

/** The app around some entries. `places` are the entries of the first level, `pages` those of the second. */
function show({ places, pages, open = true, language = 'en' }: { places?: ReactNode; pages?: ReactNode; open?: boolean; language?: string }): void {
  render(
    <MinervaProviders i18n={testI18n(language)}>
      <SidebarProvider open={open}>
        <SidebarTopBar>
          <SidebarTrigger />
        </SidebarTopBar>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              {places && <SidebarMenuItem>{places}</SidebarMenuItem>}
              {pages && (
                <SidebarMenuItem>
                  <SidebarMenuGroup icon={<svg aria-hidden="true" />} label="Case" active>
                    {pages}
                  </SidebarMenuGroup>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </MinervaProviders>,
  )
}
const icon = <svg aria-hidden="true" width="20" height="20" />
const slots = (name: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]
const slot = async (name: string): Promise<HTMLElement> => {
  await expect.poll(() => slots(name).length, { message: name }).toBe(1)
  return slots(name)[0] as HTMLElement
}
const risk = (variant: BadgeVariant = 'suspicious'): ReactNode => <Badge variant={variant}>Risk</Badge>

// Wide enough for the open sidebar. The first test would start at the width of a phone.
beforeEach(() => page.viewport(1280, 800))
afterEach(async () => {
  await forcedColors(false)
  delete document.documentElement.dataset.ground
})

describe('the name of an entry', () => {
  const places = (
    <SidebarMenuButton href="/headers" icon={icon} count={31} badge={risk()}>
      Headers
    </SidebarMenuButton>
  )
  const pages = (
    <SidebarMenuSubButton href="/links" count={4} badge={risk()}>
      Links
    </SidebarMenuSubButton>
  )

  it('is words, count and badge in the open sidebar', async () => {
    show({ places, pages })
    await expect.element(page.getByRole('link', { name: 'Headers, 31, Risk', exact: true })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Links, 4, Risk', exact: true })).toBeVisible()
    // The badge is set in capitals, and Chromium reports what it draws.
    expect(await names('link')).toEqual(['Headers, 31, RISK', 'Links, 4, RISK'])
  })

  it('is the same in the drawer', async () => {
    await page.viewport(320, 800)
    show({ places, pages })
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect.element(page.getByRole('link', { name: 'Headers, 31, Risk', exact: true })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Links, 4, Risk', exact: true })).toBeVisible()
    expect(await names('link')).toEqual(['Headers, 31, RISK', 'Links, 4, RISK'])
  })

  it('is the same in the rail, in its tooltip and in the menu beside it', async () => {
    show({ places, pages, open: false })
    await expect.element(page.getByRole('link', { name: 'Headers, 31, Risk', exact: true })).toBeInTheDocument()
    expect(await names('link')).toEqual(['Headers, 31, RISK'])
    await userEvent.tab()
    expect((await slot('tooltip-content')).textContent).toBe('Headers, 31, Risk')
    await page.getByRole('button', { name: 'Case' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Links, 4, Risk', exact: true })).toBeVisible()
    expect(await names('menuitem')).toEqual(['Links, 4, RISK'])
  })

  it.each([
    ['count only', { count: 31 }, 'Headers, 31'],
    ['badge only', { badge: risk() }, 'Headers, RISK'],
  ])('leaves out what is not there: %s', async (_case, extras, name) => {
    show({
      places: (
        <SidebarMenuButton href="/headers" icon={icon} {...extras}>
          Headers
        </SidebarMenuButton>
      ),
    })
    await slot('sidebar-menu-words')
    expect((await names('link')).map((found) => found.trim())).toEqual([name])
  })
})

describe('the count', () => {
  const entry = (count: number | undefined): ReactNode => (
    <SidebarMenuButton href="/headers" icon={icon} count={count}>
      Headers
    </SidebarMenuButton>
  )

  it.each([
    [0, 'en', '0'],
    [1204, 'en', '1,204'],
    [1204, 'de', '1.204'],
    [12_040, 'nl', '12.040'],
    // As in Portugal, not as in Brazil: no dot.
    [12_040, 'pt', '12 040'],
  ])('shows %d in %s as %s', async (count, language, text) => {
    show({ places: entry(count), language })
    expect((await slot('sidebar-menu-count')).textContent?.replace(/\s/g, ' ')).toBe(text)
  })

  it.each([undefined, Number.NaN, Number.POSITIVE_INFINITY])('shows nothing for %s', async (count) => {
    show({ places: entry(count) })
    expect((await slot('sidebar-menu-button')).textContent).toBe('Headers')
    expect(slots('sidebar-menu-count')).toHaveLength(0)
  })
})

describe('without a count and a badge', () => {
  const places = (
    <SidebarMenuButton href="/headers" icon={icon}>
      Headers
    </SidebarMenuButton>
  )
  const pages = <SidebarMenuSubButton href="/links">Links</SidebarMenuSubButton>

  it('an entry holds what it held before', async () => {
    show({ places, pages })
    expect((await slot('sidebar-menu-button')).lastElementChild?.outerHTML).toBe('<span class="min-w-0 flex-1 truncate">Headers</span>')
    expect((await slot('sidebar-menu-sub-button')).innerHTML).toBe('Links')
  })

  it('so does one in the rail, with its tooltip and its menu', async () => {
    show({ places, pages, open: false })
    expect((await slot('sidebar-menu-button')).lastElementChild?.outerHTML).toBe('<span class="sr-only">Headers</span>')
    await userEvent.tab()
    expect((await slot('tooltip-content')).firstChild?.nodeType).toBe(Node.TEXT_NODE)
    await page.getByRole('button', { name: 'Case' }).click()
    expect((await slot('sidebar-menu-sub-button')).innerHTML).toBe('Links')
  })
})

it.each([false, null, ''])('a badge that is %j is none, as in `badge={isNew && …}`', async (badge) => {
  show({
    places: (
      <SidebarMenuButton href="/headers" icon={icon} badge={badge}>
        Headers
      </SidebarMenuButton>
    ),
  })
  expect((await slot('sidebar-menu-button')).lastElementChild?.outerHTML).toBe('<span class="min-w-0 flex-1 truncate">Headers</span>')
})

describe('words of 80 characters', () => {
  const long = 'Headers of the message as the first server received it, before anybody changed it'.slice(0, 80)
  it.each([
    ['in the sidebar', 1280],
    ['in the drawer at 320px', 320],
  ])('are cut, and the count and the badge are not, %s', async (_place, width) => {
    await page.viewport(width, 800)
    show({
      places: (
        <SidebarMenuButton href="/headers" icon={icon} count={1204} badge={risk()}>
          {long}
        </SidebarMenuButton>
      ),
      pages: (
        <SidebarMenuSubButton href="/links" count={1204} badge={risk()}>
          {long}
        </SidebarMenuSubButton>
      ),
    })
    if (width < 768) await page.getByRole('button', { name: 'Menu' }).click()
    for (const name of ['sidebar-menu-button', 'sidebar-menu-sub-button']) {
      const row = await slot(name)
      const part = (wanted: string): HTMLElement => row.querySelector(`[data-slot="${wanted}"]`) as HTMLElement
      const words = part('sidebar-menu-words')
      expect(words.scrollWidth, name).toBeGreaterThan(words.clientWidth)
      expect(words.clientWidth, name).toBeGreaterThan(20)
      const [first, count, badge, edge] = [words, part('sidebar-menu-count'), part('badge'), row].map((element) => element.getBoundingClientRect()) as [
        DOMRect,
        DOMRect,
        DOMRect,
        DOMRect,
      ]
      expect(part('sidebar-menu-count').scrollWidth).toBeLessThanOrEqual(part('sidebar-menu-count').clientWidth)
      expect(count.left).toBeGreaterThanOrEqual(first.right)
      expect(badge.left).toBeGreaterThanOrEqual(count.right)
      expect(badge.right).toBeCloseTo(edge.right - 12, 0)
      // Nothing makes the row higher than one without them, and the parts stand on one line.
      expect(edge.height).toBe(window.matchMedia('(pointer: coarse)').matches ? 44 : 36)
      const middle = (box: DOMRect): number => box.top + box.height / 2
      for (const box of [first, count, badge]) expect(Math.abs(middle(box) - middle(edge))).toBeLessThanOrEqual(1)
    }
  })
})

const variants: readonly BadgeVariant[] = ['default', 'secondary', 'outline', 'info', 'success', 'warning', 'error', 'suspicious']

/** The colour as red, green, blue, and how opaque it is. */
function channels(color: string): number[] {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  return [...context.getImageData(0, 0, 1, 1).data]
}
/** The first fill behind the words of this element. */
function fillBehind(element: Element): number[] {
  for (let at: Element | null = element; at; at = at.parentElement) {
    const fill = channels(getComputedStyle(at).backgroundColor)
    if (fill[3] === 255) return fill
  }
  return [255, 255, 255, 255]
}
function contrast(element: Element): number {
  const light = (color: number[]): number => {
    const [r = 0, g = 0, b = 0] = color.map((value) => {
      const part = value / 255
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [dark = 0, bright = 0] = [light(channels(getComputedStyle(element).color)), light(fillBehind(element))].sort((a, b) => a - b)
  return (bright + 0.05) / (dark + 0.05)
}

describe.each(['light', 'dark'])('on %s', (ground) => {
  it.each(variants)('the count and a badge in %s are readable on the marked entry, and in the tooltip', async (variant) => {
    document.documentElement.dataset.ground = ground
    const places = (
      <SidebarMenuButton href="/headers" icon={icon} count={31} badge={risk(variant)} active>
        Headers
      </SidebarMenuButton>
    )
    show({ places, open: false })
    await slot('sidebar-menu-button')
    await userEvent.tab()
    const bubble = await slot('tooltip-content')
    for (const name of ['sidebar-menu-count', 'badge'])
      expect(contrast(bubble.querySelector(`[data-slot="${name}"]`) as Element), name).toBeGreaterThanOrEqual(4.5)
    // The badge has an edge of its own there: the fill behind it is not the fill of the bubble.
    expect(fillBehind(bubble.querySelector('[data-slot="sidebar-menu-badge"]') as Element)).not.toEqual(fillBehind(bubble))
  })

  it.each(variants)('the same in the open sidebar, and in a contrast theme, in %s', async (variant) => {
    document.documentElement.dataset.ground = ground
    const places = (
      <SidebarMenuButton href="/headers" icon={icon} count={31} badge={risk(variant)} active>
        Headers
      </SidebarMenuButton>
    )
    show({ places })
    const count = await slot('sidebar-menu-count')
    const badge = await slot('badge')
    const row = await slot('sidebar-menu-button')
    expect(contrast(count)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(badge)).toBeGreaterThanOrEqual(4.5)
    expect(fillBehind(badge.parentElement as Element)).not.toEqual(fillBehind(row))
    await forcedColors(true)
    const theme = getComputedStyle(row)
    for (const part of [count, badge]) {
      expect(getComputedStyle(part).color).toBe(theme.color)
      expect(fillBehind(part)).toEqual(channels(theme.backgroundColor))
    }
  })
})
