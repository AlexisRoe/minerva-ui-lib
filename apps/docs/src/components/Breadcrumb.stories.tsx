import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbHome,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'minerva-ui-lib/components/breadcrumb'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Levels() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbHome href="/" />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/reports">Reports</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/reports/march">March</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Your parcel is waiting</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

async function check(canvasElement: HTMLElement): Promise<void> {
  const nav = within(within(canvasElement).getByRole('navigation', { name: 'Breadcrumb' }))
  // Four levels: the separators are not list items for screen readers.
  await expect(nav.getAllByRole('listitem')).toHaveLength(4)
  await expect(nav.getByText('Your parcel is waiting')).toHaveAttribute('aria-current', 'page')
  // Tab goes through the links and skips the current page.
  const links = nav.getAllByRole('link')
  await expect(links.map((link) => link.getAttribute('aria-label') ?? link.textContent)).toEqual(['Start page', 'Reports', 'March'])
  await expect(getComputedStyle(links[1] as Element).color).toBe(getComputedStyle(nav.getByText('Your parcel is waiting')).color)
  // As large as all other navigation, and still easy to hit.
  await expect(getComputedStyle(links[1] as Element).fontSize).toBe('14px')
  for (const link of links) await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
  for (const link of links) {
    await userEvent.tab()
    await expect(link).toHaveFocus()
  }
  await userEvent.tab()
  await expect(canvasElement.contains(document.activeElement)).toBe(false)
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Levels />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Levels />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The middle levels in a menu. The three dots name the button. */
export const Collapsed = meta.story({
  name: 'Levels in a menu',
  parameters: { a11y: { context: 'body' } },
  render: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbHome href="/" />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/reports">Reports</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer rounded-md hover:text-foreground">
              <BreadcrumbEllipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>This year</DropdownMenuItem>
              <DropdownMenuItem>March</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Your parcel is waiting</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'More levels' })
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'This year' })).toBeVisible())
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'This year' })).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
})
