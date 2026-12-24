import { Button } from 'minerva-ui-lib/components/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from 'minerva-ui-lib/components/dropdown-menu'
import { CopyIcon, FlagIcon } from 'minerva-ui-lib/icons'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/DropdownMenu',
  component: DropdownMenu,
  // The menu renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

const onCopy = fn()

function Actions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />}>More actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onCopy}>
          Copy link <DropdownMenuShortcut>Ctrl C</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled={true}>Release email</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Quarantine</DropdownMenuItem>
            <DropdownMenuItem>Archive</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete email</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

async function openWithKeyboard(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.tab()
  await expect(within(canvasElement).getByRole('button')).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  const menu = await screen.findByRole('menu')
  // The menu exists a moment before it has focus, and a key pressed in between is lost.
  await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true))
  return menu
}

const item = (name: string | RegExp) => screen.getByRole('menuitem', { name })

/** The less common actions for one thing, behind one button. The action that cannot be undone comes last, on its own. */
export const OpenOnPaper = meta.story({
  name: 'Actions',
  globals: { ground: 'paper' },
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />}>More actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          Copy link <DropdownMenuShortcut>Ctrl C</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>Release email</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Quarantine</DropdownMenuItem>
            <DropdownMenuItem>Archive</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete email</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
    // The shared hover fill, and full ink for the muted shortcut on it (ADR 0035).
    await waitFor(() => expect(item(/Copy link/)).toHaveFocus())
    await expect(getComputedStyle(item(/Copy link/)).backgroundColor).toBe('rgb(234, 234, 235)')
    await expect(getComputedStyle(screen.getByText('Ctrl C')).color).toBe('rgb(36, 36, 36)')
    await userEvent.keyboard('{End}')
    await waitFor(() => expect(item('Delete email')).toHaveFocus())
    await expect(getComputedStyle(item('Delete email')).color).toBe('rgb(198, 40, 40)')
  },
})

/** Icons help people find an action they use often. An item without one gets `inset`, so the texts line up. */
export const WithIcons = meta.story({
  name: 'With icons',
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />}>Email</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <CopyIcon /> Copy link
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FlagIcon /> Report email
        </DropdownMenuItem>
        <DropdownMenuItem inset>View findings</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
    await expect(item('View findings')).toHaveAttribute('data-inset')
  },
})

/** Settings of a view: several that are on or off, and one choice out of a few. The menu stays open while people choose. */
export const WithOptions = meta.story({
  name: 'Checkbox and radio items',
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />}>View</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem defaultChecked>Sender</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Attachments</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup defaultValue="new">
          <DropdownMenuLabel>Order</DropdownMenuLabel>
          <DropdownMenuRadioItem value="new">Newest first</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="old">Oldest first</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvasElement }) => {
    await openWithKeyboard(canvasElement)
    await waitFor(() => expect(screen.getByRole('group', { name: 'Columns' })).toBeVisible())
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Attachments' }))
    await expect(screen.getByRole('menuitemcheckbox', { name: 'Attachments' })).toBeChecked()
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Oldest first' }))
    await expect(screen.getByRole('menuitemradio', { name: 'Oldest first' })).toBeChecked()
    await expect(screen.getByRole('menuitemradio', { name: 'Newest first' })).not.toBeChecked()
    await expect(screen.getByRole('menu')).toBeVisible()
  },
})

/** The same menu in a Midnight view. */
export const OpenOnMidnight = OpenOnPaper.extend({
  name: 'Actions on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    const menu = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(menu).boxShadow).toContain('rgb(53, 47, 75) 0px 0px 0px 1px')
    await userEvent.keyboard('{End}')
    await waitFor(() => expect(item('Delete email')).toHaveFocus())
    await expect(getComputedStyle(item('Delete email')).color).toBe('rgb(249, 112, 102)')
  },
})

/** Arrow keys, typing, a submenu, Enter and Escape, without a mouse. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  name: 'Keyboard',
  render: () => <Actions />,
  play: async ({ canvasElement }) => {
    onCopy.mockClear()
    await openWithKeyboard(canvasElement)
    await waitFor(() => expect(item(/Copy link/)).toHaveFocus())
    await userEvent.keyboard('m')
    await waitFor(() => expect(item('Move to')).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(item('Quarantine')).toHaveFocus())
    await userEvent.keyboard('{ArrowLeft}')
    await waitFor(() => expect(item('Move to')).toHaveFocus())
    await userEvent.keyboard('{Home}')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(onCopy).toHaveBeenCalledTimes(1)
    const trigger = within(canvasElement).getByRole('button')
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await screen.findByRole('menu')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
})
