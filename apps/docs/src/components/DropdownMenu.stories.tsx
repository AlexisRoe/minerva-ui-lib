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

function Options() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />}>View</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem defaultChecked={true}>Sender</DropdownMenuCheckboxItem>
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

/** Arrow keys, typing, a submenu, Enter and Escape, without a mouse. */
export const Keyboard = meta.story({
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

/** Left open on the destructive item, so axe and the contrast check see its highlight. */
export const OpenOnPaper = meta.story({
  name: 'Actions, open on Paper',
  globals: { ground: 'paper' },
  render: () => <Actions />,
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

export const OpenOnMidnight = meta.story({
  name: 'Actions, open on Midnight',
  globals: { ground: 'night' },
  render: () => <Actions />,
  play: async ({ canvasElement }) => {
    const menu = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(menu).boxShadow).toContain('rgb(53, 47, 75) 0px 0px 0px 1px')
    await userEvent.keyboard('{End}')
    await waitFor(() => expect(item('Delete email')).toHaveFocus())
    await expect(getComputedStyle(item('Delete email')).color).toBe('rgb(249, 112, 102)')
  },
})

/** Checkbox and radio items keep the menu open, and show their state with a check mark. */
export const WithOptions = meta.story({
  name: 'Checkbox and radio items',
  render: () => <Options />,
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
