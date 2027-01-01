import { Logo } from 'minerva-ui-lib/brand'
import { Badge } from 'minerva-ui-lib/components/badge'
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
  parameters: { grounds: ['light', 'dark'], a11y: { context: 'body' } },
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

const at = (ground: 'light' | 'dark', value: string) => ({ ground, viewport: { value, isRotated: false } })
const changed = fn()

/**
 * The frame of an application: places in the first level, their pages in the second, and the settings at the
 * bottom. On a narrow window it becomes a rail of icons, and on a phone a drawer.
 */
export const OnPaper = meta.story({
  name: 'Light',
  globals: at('light', 'w1280'),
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
  globals: at('light', 'w1280'),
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

/**
 * When a place has something to count, or something on it needs attention. The count is a plain number, the badge
 * always a word. Words that are too long are cut, and the count and the badge stay.
 */
export const CountAndBadge = meta.story({
  name: 'Count and badge',
  globals: at('light', 'w1280'),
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
              <SidebarMenuButton href="/reports" icon={<InboxIcon size={20} />} count={1204} badge={<Badge variant="info">New</Badge>}>
                Reports
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="/calendar" icon={<CalendarIcon size={20} />} count={0}>
                Calendar
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="/people" icon={<UsersIcon size={20} />} count={12} badge={<Badge variant="secondary">New</Badge>}>
                People who reported an email this month
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuGroup icon={<ChartColumnIcon size={20} />} label="Case 1042" active>
                <SidebarMenuSubButton href="/case/headers" count={31} badge={<Badge variant="suspicious">Risk</Badge>}>
                  Headers
                </SidebarMenuSubButton>
                <SidebarMenuSubButton href="/case/links" count={4}>
                  Links
                </SidebarMenuSubButton>
                <SidebarMenuSubButton href="/case/files" count={2} badge={<Badge variant="outline">New</Badge>} active>
                  Attachments and pictures
                </SidebarMenuSubButton>
                <SidebarMenuSubButton href="/case/notes">Notes</SidebarMenuSubButton>
              </SidebarMenuGroup>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col gap-4 p-4 md:p-8">
          <Heading level={1} size="h3">
            Attachments and pictures
          </Heading>
          <Text>The email came with two files.</Text>
        </div>
      </SidebarInset>
    </SidebarProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Reports, 1,204, New' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Attachments and pictures, 2, New' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getByRole('link', { name: 'Calendar, 0' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Notes' })).toHaveTextContent(/^Notes$/)
    // Only the words are cut.
    const people = canvas.getByRole('link', { name: 'People who reported an email this month, 12, New' })
    const words = slot(people, 'sidebar-menu-words') as HTMLElement
    await expect(words.scrollWidth).toBeGreaterThan(words.clientWidth)
    const edge = people.getBoundingClientRect().right
    await expect(edge - (slot(people, 'badge') as HTMLElement).getBoundingClientRect().right).toBeCloseTo(12, 0)
    await expect((slot(people, 'sidebar-menu-count') as HTMLElement).getBoundingClientRect().left).toBeGreaterThan(words.getBoundingClientRect().left)
  },
})

/** The same entries on the dark ground. */
export const CountAndBadgeDark = CountAndBadge.extend({
  tags: ['test-only'],
  name: 'Count and badge, dark',
  globals: at('dark', 'w1280'),
})

/** The tooltip of an entry says all three. Left open, so axe runs on it. */
export const CountAndBadgeRail = CountAndBadge.extend({
  tags: ['test-only'],
  name: 'Count and badge, in the rail',
  globals: at('light', 'w768'),
  play: async ({ canvas }) => {
    canvas.getByRole('link', { name: 'Reports, 1,204, New' }).focus()
    await waitFor(() => expect(slot(document.body, 'tooltip-content')).toHaveTextContent('Reports, 1,204, New'))
  },
})

/** The second level beside the rail. Left open, so axe and the contrast check run on the menu. */
export const CountAndBadgeRailMenu = CountAndBadge.extend({
  tags: ['test-only'],
  name: 'Count and badge, in the menu beside the rail, dark',
  globals: at('dark', 'w768'),
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Case 1042' }).focus()
    await userEvent.keyboard('{Enter}')
    await screen.findByRole('menuitem', { name: 'Headers, 31, Risk' })
    await expect(screen.getByRole('menuitem', { name: 'Attachments and pictures, 2, New' })).toHaveAttribute('aria-current', 'page')
  },
})

/** The drawer shows the same as the open sidebar. Left open, so axe runs on it. */
export const CountAndBadgePhone = CountAndBadge.extend({
  tags: ['test-only'],
  name: 'Count and badge, in the drawer',
  globals: at('light', 'w320'),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    const drawer = within(await screen.findByRole('dialog', { name: 'Menu' }))
    await expect(drawer.getByRole('link', { name: 'Headers, 31, Risk' })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** When your app remembers the choice of the user. The sidebar stores nothing itself. */
export const Controlled = meta.story({
  name: 'Controlled by the app',
  globals: at('light', 'w1280'),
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

/** The same frame around a suspicious email, on the dark ground. */
export const OnMidnight = OnPaper.extend({
  name: 'Dark',
  globals: at('dark', 'w1280'),
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByRole('main'), { fill: '#141414' })
  },
})

/** The app hears about each choice. */
export const ReportsTheChoice = meta.story({
  name: 'Reports the choice',
  tags: ['test-only'],
  globals: at('light', 'w1280'),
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
  globals: at('light', 'w768'),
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
  name: 'Rail with an open menu, dark',
  globals: at('dark', 'w768'),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Insights' }))
    await screen.findByRole('menuitem', { name: 'Teams' })
  },
})

/** The navigation is a drawer behind the menu button. Escape and a link close it. */
export const Phone = OnPaper.extend({
  tags: ['test-only'],
  name: 'At 320px',
  globals: at('light', 'w320'),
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
  name: 'Open drawer, dark',
  globals: at('dark', 'w320'),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    await screen.findByRole('dialog', { name: 'Menu' })
  },
})

/** The same on a page from right to left. */
export const RailRightToLeft = Rail.extend({ name: 'Rail, right to left', tags: ['test-only'], globals: { ...at('light', 'w768'), direction: 'rtl' } })

/** The same on a page from right to left. */
export const PhoneRightToLeft = Phone.extend({ name: 'At 320px, right to left', tags: ['test-only'], globals: { ...at('light', 'w320'), direction: 'rtl' } })
