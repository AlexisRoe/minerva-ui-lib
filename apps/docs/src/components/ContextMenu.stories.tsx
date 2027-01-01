import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from 'minerva-ui-lib/components/context-menu'
import { expect, fireEvent, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/ContextMenu',
  component: ContextMenu,
  // The menu renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

const onCopy = fn()

function Row() {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        role="group"
        aria-label="Invoice overdue, held"
        className="rounded-lg bg-card p-6 font-body text-body text-card-foreground"
      >
        Invoice overdue. Right-click for actions.
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={onCopy}>
          Copy link <ContextMenuShortcut>Ctrl C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuCheckboxItem defaultChecked={true}>Follow this email</ContextMenuCheckboxItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Quarantine</ContextMenuItem>
            <ContextMenuItem>Archive</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete email</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const item = (name: string | RegExp) => screen.getByRole('menuitem', { name })

/** What the browser sends for a right-click, the menu key and Shift+F10. */
async function open(canvasElement: HTMLElement): Promise<HTMLElement> {
  const row = within(canvasElement).getByRole('group', { name: 'Invoice overdue, held' })
  await userEvent.tab()
  await expect(row).toHaveFocus()
  const { left, top } = row.getBoundingClientRect()
  await fireEvent.contextMenu(row, { clientX: left + 24, clientY: top + 24 })
  const menu = await screen.findByRole('menu')
  // Keys work once the menu has taken focus.
  await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true))
  return menu
}

/** A shortcut to the actions for one row, on right-click or a long press. The same actions are also behind a visible button. */
export const OpenOnPaper = meta.story({
  name: 'Actions for a row',
  globals: { ground: 'light' },
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        role="group"
        aria-label="Invoice overdue, held"
        className="rounded-lg bg-card p-6 font-body text-body text-card-foreground"
      >
        Invoice overdue. Right-click for actions.
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          Copy link <ContextMenuShortcut>Ctrl C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuCheckboxItem defaultChecked>Follow this email</ContextMenuCheckboxItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Quarantine</ContextMenuItem>
            <ContextMenuItem>Archive</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete email</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvasElement }) => {
    await open(canvasElement)
    await userEvent.keyboard('{End}')
    await waitFor(() => expect(item('Delete email')).toHaveFocus())
  },
})

/** The same menu in the dark mode. */
export const OpenOnMidnight = OpenOnPaper.extend({
  name: 'Actions, dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    const menu = await open(canvasElement)
    await expect(getComputedStyle(menu).boxShadow).toContain('rgb(230, 230, 230) 0px 0px 0px 1px')
    await userEvent.keyboard('{End}')
    await waitFor(() => expect(item('Delete email')).toHaveFocus())
  },
})

/** Arrow keys, a submenu and Enter. Escape closes it. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  name: 'Keyboard',
  render: () => <Row />,
  play: async ({ canvasElement, globals }) => {
    const { next, previous } = arrows(globals)
    onCopy.mockClear()
    const menu = await open(canvasElement)
    await waitFor(() => expect(menu).toBeVisible())
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(item(/Copy link/)).toHaveFocus())
    await userEvent.keyboard('m')
    await waitFor(() => expect(item('Move to')).toHaveFocus())
    await userEvent.keyboard(next)
    await waitFor(() => expect(item('Quarantine')).toHaveFocus())
    await userEvent.keyboard(previous)
    await waitFor(() => expect(item('Move to')).toHaveFocus())
    await userEvent.keyboard('{Home}')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(onCopy).toHaveBeenCalledTimes(1)
  },
})

/** The same on a page from right to left: the arrow keys go where they point. */
export const KeyboardRightToLeft = Keyboard.extend({ name: 'Keyboard, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })

/** Escape closes the menu and returns focus to the row. */
export const Escape = OpenOnPaper.extend({
  tags: ['test-only'],
  name: 'Escape returns focus',
  play: async ({ canvasElement }) => {
    const menu = await open(canvasElement)
    await waitFor(() => expect(menu).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(within(canvasElement).getByRole('group')).toHaveFocus())
  },
})
