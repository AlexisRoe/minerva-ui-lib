import { Logo } from 'minerva-ui-lib/brand'
import { Heading } from 'minerva-ui-lib/components/heading'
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
import { Text } from 'minerva-ui-lib/components/text'
import { CalendarIcon, ChartColumnIcon, InboxIcon, SettingsIcon, UsersIcon } from 'minerva-ui-lib/icons'
import { type MouseEvent, type ReactElement, useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

/** The stories stay where they are when somebody follows a link. */
const stay = (event: MouseEvent): void => {
  if (event.target instanceof Element && event.target.closest('a[href^="/"]')) event.preventDefault()
}

const meta = preview.meta({
  title: 'Components/Sidebar',
  component: SidebarProvider,
  parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } },
  decorators: [
    (Story) => (
      <div className="contents" onClickCapture={stay}>
        <Story />
      </div>
    ),
  ],
})

/** The logo, or the mark alone in the rail. */
function Brand(): ReactElement {
  return <Logo size={24} variant={useSidebar().rail ? 'mark' : 'full'} title="Minerva" />
}

const at = (ground: 'paper' | 'night', value: string) => ({ ground, viewport: { value, isRotated: false } })
const changed = fn()

/**
 * The frame of an application: places in the first level, their pages in the second, and the settings at the
 * bottom. On a narrow window it becomes a rail of icons, and on a phone a drawer.
 */
export const OnPaper = meta.story({
  name: 'On Paper',
  globals: at('paper', 'w1280'),
  render: () => (
    <SidebarProvider>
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
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/reports" icon={<InboxIcon size={20} />}>
                Reports
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="/calendar" icon={<CalendarIcon size={20} />}>
                Calendar
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuGroup icon={<ChartColumnIcon size={20} />} label="Insights" active>
                <SidebarMenuSubButton href="/insights/lessons">Lessons</SidebarMenuSubButton>
                <SidebarMenuSubButton href="/insights/teams" active>
                  Teams
                </SidebarMenuSubButton>
              </SidebarMenuGroup>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarSeparator />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/people" icon={<UsersIcon size={20} />}>
                People
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/settings" icon={<SettingsIcon size={20} />}>
                  Settings
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col gap-4 p-4 md:p-8">
          <Heading level={1} size="h3">
            Teams
          </Heading>
          <Text>The content scrolls by itself. The navigation stays.</Text>
        </div>
      </SidebarInset>
    </SidebarProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    const sidebar = () => slot(canvasElement, 'sidebar') as HTMLElement
    await expect(sidebar().getBoundingClientRect().width).toBe(240)
    await expectMeasures(canvas.getByRole('main'), { fill: '#FFFFFF', radius: '0px' })
    const main = canvas.getByRole('main').getBoundingClientRect()
    await expect([main.top, window.innerWidth - main.right, window.innerHeight - main.bottom]).toEqual([0, 0, 0])
    // The second level is open, because the page is in it.
    await expect(canvas.getByRole('link', { name: 'Teams' })).toHaveAttribute('aria-current', 'page')
    const group = canvas.getByRole('button', { name: 'Insights' })
    await expect(group).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(group)
    await waitFor(() => expect(canvas.queryByRole('link', { name: 'Teams' })).toBeNull())
    await userEvent.click(group)
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse the sidebar' }))
    await waitFor(() => expect(sidebar().getBoundingClientRect().width).toBe(64))
    // The button keeps the focus and has a new name.
    await expect(canvas.getByRole('button', { name: 'Open the sidebar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(sidebar().getBoundingClientRect().width).toBe(240))
  },
})

/** When the content needs the width, such as a calendar. The icons keep their names as tooltips, and the second level opens as a menu. */
export const Collapsed = meta.story({
  name: 'Starts as a rail',
  globals: at('paper', 'w1280'),
  render: () => (
    <SidebarProvider defaultOpen={false}>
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
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/reports" icon={<InboxIcon size={20} />} active>
                Reports
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuGroup icon={<ChartColumnIcon size={20} />} label="Insights">
                <SidebarMenuSubButton href="/insights/lessons">Lessons</SidebarMenuSubButton>
                <SidebarMenuSubButton href="/insights/teams">Teams</SidebarMenuSubButton>
              </SidebarMenuGroup>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="p-4 md:p-8">
          <Heading level={1} size="h3">
            Reports
          </Heading>
          <Text>The sidebar starts as a rail, and people can open it.</Text>
        </div>
      </SidebarInset>
    </SidebarProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(slot(canvasElement, 'sidebar')?.getBoundingClientRect().width).toBe(64)
    await userEvent.click(canvas.getByRole('button', { name: 'Open the sidebar' }))
    await waitFor(() => expect(slot(canvasElement, 'sidebar')?.getBoundingClientRect().width).toBe(240))
  },
})

/** When your app remembers the choice of the user. The sidebar stores nothing itself. */
export const Controlled = meta.story({
  name: 'Controlled by the app',
  globals: at('paper', 'w1280'),
  render: function App() {
    const [open, setOpen] = useState(true)
    return (
      <SidebarProvider open={open} onOpenChange={setOpen}>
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
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/reports" icon={<InboxIcon size={20} />} active>
                  Reports
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuGroup icon={<ChartColumnIcon size={20} />} label="Insights">
                  <SidebarMenuSubButton href="/insights/lessons">Lessons</SidebarMenuSubButton>
                  <SidebarMenuSubButton href="/insights/teams">Teams</SidebarMenuSubButton>
                </SidebarMenuGroup>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="p-4 md:p-8">
            <Heading level={1} size="h3">
              Reports
            </Heading>
            <Text>{open ? 'The sidebar is open.' : 'The sidebar is a rail.'}</Text>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('The sidebar is open.')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse the sidebar' }))
    await expect(await canvas.findByText('The sidebar is a rail.')).toBeVisible()
    await waitFor(() => expect(slot(canvasElement, 'sidebar')?.getBoundingClientRect().width).toBe(64))
  },
})

/** The same frame around a suspicious email, where the whole view is on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: at('night', 'w1280'),
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByRole('main'), { fill: '#141414' })
  },
})

/** The app hears about each choice. */
export const ReportsTheChoice = meta.story({
  name: 'Reports the choice',
  tags: ['test-only'],
  globals: at('paper', 'w1280'),
  render: () => (
    <SidebarProvider onOpenChange={changed}>
      <Sidebar>
        <SidebarTrigger />
      </Sidebar>
      <SidebarInset>
        <Heading level={1}>Reports</Heading>
      </SidebarInset>
    </SidebarProvider>
  ),
  play: async ({ canvas }) => {
    changed.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse the sidebar' }))
    await expect(changed).toHaveBeenLastCalledWith(false)
    await userEvent.click(canvas.getByRole('button', { name: 'Open the sidebar' }))
    await expect(changed).toHaveBeenLastCalledWith(true)
  },
})

/** Below 1024px the rail comes by itself. Its entries keep their names, and the second level is a menu. */
export const Rail = OnPaper.extend({
  tags: ['test-only'],
  name: 'As a rail',
  globals: at('paper', 'w768'),
  play: async ({ canvas, canvasElement }) => {
    await expect(slot(canvasElement, 'sidebar')?.getBoundingClientRect().width).toBe(64)
    // The icons keep their names, and show them.
    canvas.getByRole('link', { name: 'Calendar' }).focus()
    await waitFor(() => expect(slot(document.body, 'tooltip-content')).toHaveTextContent('Calendar'))
    canvas.getByRole('button', { name: 'Insights' }).focus()
    await userEvent.keyboard('{Enter}')
    const teams = await screen.findByRole('menuitem', { name: 'Teams' })
    await expect(teams).toHaveAttribute('aria-current', 'page')
    await expect(teams).toHaveAttribute('href', '/insights/teams')
    await expect(getComputedStyle(teams).fontWeight).toBe('700')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Insights' })).toHaveFocus())
    // axe runs after this. It must not meet a menu that is still closing.
    await waitFor(() => expect(screen.queryByRole('menuitem', { name: 'Teams' })).toBeNull())
  },
})

/** Left open, so axe and the contrast check run on the menu. */
export const RailMenuOnMidnight = OnPaper.extend({
  tags: ['test-only'],
  name: 'Rail with an open menu on Midnight',
  globals: at('night', 'w768'),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Insights' }))
    await screen.findByRole('menuitem', { name: 'Teams' })
  },
})

/** The navigation is a drawer behind the menu button. Escape and a link close it. */
export const Phone = OnPaper.extend({
  tags: ['test-only'],
  name: 'At 320px',
  globals: at('paper', 'w320'),
  play: async ({ canvas }) => {
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
    await expect(canvas.queryByRole('navigation')).toBeNull()
    const button = canvas.getByRole('button', { name: 'Menu' })
    await userEvent.click(button)
    await screen.findByRole('dialog', { name: 'Menu' })
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(button).toHaveFocus())
    // A link closes the drawer.
    await userEvent.click(button)
    await userEvent.click(within(await screen.findByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'Teams' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** Left open, so axe and the contrast check run on the drawer. */
export const PhoneMenu = OnPaper.extend({
  tags: ['test-only'],
  name: 'Open drawer on Midnight',
  globals: at('night', 'w320'),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    await screen.findByRole('dialog', { name: 'Menu' })
  },
})
