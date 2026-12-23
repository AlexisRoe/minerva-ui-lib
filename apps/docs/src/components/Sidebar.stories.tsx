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
import type { MouseEvent, ReactElement } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Sidebar',
  component: SidebarProvider,
  parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

function Brand(): ReactElement {
  return <Logo size={24} variant={useSidebar().rail ? 'mark' : 'full'} title="Minerva" />
}

/** The stories stay where they are when somebody follows a link. */
const stay = (event: MouseEvent): void => {
  if (event.target instanceof Element && event.target.closest('a[href^="/"]')) event.preventDefault()
}

function Page({ defaultOpen, onOpenChange }: { defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }): ReactElement {
  return (
    <SidebarProvider defaultOpen={defaultOpen} onOpenChange={onOpenChange} onClickCapture={stay}>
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
        <SidebarContent onClickCapture={stay}>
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
  )
}

const at = (ground: 'paper' | 'night', value: string) => ({ ground, viewport: { value, isRotated: false } })
const changed = fn()

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: at('paper', 'w1280'),
  render: () => <Page onOpenChange={changed} />,
  play: async ({ canvas, canvasElement }) => {
    const sidebar = () => slot(canvasElement, 'sidebar') as HTMLElement
    await expect(sidebar().clientWidth).toBe(240)
    await expectMeasures(canvas.getByRole('main'), { fill: '#FFFFFF', radius: '16px' })
    const main = canvas.getByRole('main').getBoundingClientRect()
    await expect([main.top, window.innerWidth - main.right, window.innerHeight - main.bottom]).toEqual([8, 8, 8])
    // The second level is open, because the page is in it.
    await expect(canvas.getByRole('link', { name: 'Teams' })).toHaveAttribute('aria-current', 'page')
    const group = canvas.getByRole('button', { name: 'Insights' })
    await expect(group).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(group)
    await waitFor(() => expect(canvas.queryByRole('link', { name: 'Teams' })).toBeNull())
    await userEvent.click(group)
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse the sidebar' }))
    await waitFor(() => expect(sidebar().clientWidth).toBe(64))
    await expect(changed).toHaveBeenLastCalledWith(false)
    // The button keeps the focus and has a new name.
    await expect(canvas.getByRole('button', { name: 'Open the sidebar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(sidebar().clientWidth).toBe(240))
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: at('night', 'w1280'), render: () => <Page /> })

export const Rail = meta.story({
  name: 'As a rail',
  globals: at('paper', 'w768'),
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    await expect(slot(canvasElement, 'sidebar')?.clientWidth).toBe(64)
    // The icons keep their names, and show them.
    canvas.getByRole('link', { name: 'Calendar' }).focus()
    await waitFor(() => expect(slot(document.body, 'tooltip-content')).toHaveTextContent('Calendar'))
    canvas.getByRole('button', { name: 'Insights' }).focus()
    await userEvent.keyboard('{Enter}')
    const teams = await screen.findByRole('menuitem', { name: 'Teams' })
    await expect(teams).toHaveAttribute('aria-current', 'page')
    await expect(teams).toHaveAttribute('href', '/insights/teams')
    await expect(getComputedStyle(teams).fontWeight).toBe('500')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Insights' })).toHaveFocus())
  },
})

export const RailMenuOnMidnight = meta.story({
  name: 'Rail with an open menu on Midnight',
  globals: at('night', 'w768'),
  render: () => <Page />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Insights' }))
    await screen.findByRole('menuitem', { name: 'Teams' })
  },
})

export const Phone = meta.story({
  name: 'At 320px',
  globals: at('paper', 'w320'),
  render: () => <Page />,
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

export const PhoneMenu = meta.story({
  name: 'Open drawer on Midnight',
  globals: at('night', 'w320'),
  render: () => <Page />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    await screen.findByRole('dialog', { name: 'Menu' })
  },
})
