import { Button } from 'minerva-ui-lib/components/button'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'minerva-ui-lib/components/navigation-menu'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/NavigationMenu',
  component: NavigationMenu,
  parameters: {
    layout: 'centered',
    grounds: ['light', 'dark'],
    a11y: {
      // The panel renders in a portal on body, so axe checks the whole page.
      context: 'body',
      config: {
        rules: [
          // This list replaces the one in preview.tsx, so repeat its rule: assertContrast checks contrast.
          { id: 'color-contrast', enabled: false },
          // ADR 0028: Base UI's focus guards are hidden and focusable, and pass focus on at once. Only
          // they are left out. The keyboard stories below prove that focus never stays on one.
          { id: 'aria-hidden-focus', selector: '[aria-hidden="true"]:not([data-base-ui-focus-guard])' },
        ],
      },
    },
  },
})

function Main({ open }: { open?: string }) {
  return (
    <NavigationMenu defaultValue={open}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="/reports" active>
            Reports
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem value="training">
          <NavigationMenuTrigger>Training</NavigationMenuTrigger>
          <NavigationMenuContent className="w-56">
            <NavigationMenuLink href="/training/phishing">Phishing</NavigationMenuLink>
            <NavigationMenuLink href="/training/passwords">Passwords</NavigationMenuLink>
            <NavigationMenuLink href="/training/usb-sticks">USB sticks</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="help">
          <NavigationMenuTrigger>Help</NavigationMenuTrigger>
          <NavigationMenuContent className="w-56">
            <NavigationMenuLink href="/help/contact">Contact</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

async function isOpen(): Promise<void> {
  await waitFor(() => expect(screen.getByRole('link', { name: 'Phishing' })).toBeVisible())
}

async function opens({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  within(canvasElement).getByRole('button', { name: 'Training' }).focus()
  await userEvent.keyboard('{Enter}')
  await isOpen()
}

/** The main sections of an app or a site. A section with one page is a link, a section with many opens a panel. */
export const OpenOnPaper = meta.story({
  name: 'Sections',
  globals: { ground: 'light' },
  render: () => (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="/reports" active>
            Reports
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem value="training">
          <NavigationMenuTrigger>Training</NavigationMenuTrigger>
          <NavigationMenuContent className="w-56">
            <NavigationMenuLink href="/training/phishing">Phishing</NavigationMenuLink>
            <NavigationMenuLink href="/training/passwords">Passwords</NavigationMenuLink>
            <NavigationMenuLink href="/training/usb-sticks">USB sticks</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="help">
          <NavigationMenuTrigger>Help</NavigationMenuTrigger>
          <NavigationMenuContent className="w-56">
            <NavigationMenuLink href="/help/contact">Contact</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
  play: opens,
})

/** For a section with many pages. The layout of the panel is yours. */
export const TwoColumns = meta.story({
  name: 'Two columns',
  render: () => (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Training</NavigationMenuTrigger>
          <NavigationMenuContent className="grid w-80 grid-cols-2">
            <NavigationMenuLink href="/training">All lessons</NavigationMenuLink>
            <NavigationMenuLink href="/training/phishing">Phishing</NavigationMenuLink>
            <NavigationMenuLink href="/training/passwords">Passwords</NavigationMenuLink>
            <NavigationMenuLink href="/training/usb-sticks">USB sticks</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
  play: opens,
})

/** The same menu in the dark mode. */
export const OpenOnMidnight = OpenOnPaper.extend({ name: 'Sections, dark', globals: { ground: 'dark' }, play: opens })

/** Enter opens a panel, Tab goes into it, and Escape closes it and returns focus. */
export const Keyboard = OpenOnPaper.extend({
  tags: ['test-only'],
  name: 'Keyboard',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Training' })
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Reports' })).toHaveAttribute('aria-current', 'page')
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const phishing = await screen.findByRole('link', { name: 'Phishing' })
    await waitFor(() => expect(phishing).toBeVisible())
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await userEvent.tab()
    await waitFor(() => expect(phishing).toHaveFocus())
    // All the way through the panel and back. Base UI's hidden focus guards pass focus on, so it
    // always lands on something people can see.
    const landed = async (name: string) => {
      await waitFor(() => expect(document.activeElement).toHaveAccessibleName(name))
      await expect(document.activeElement).not.toHaveAttribute('data-base-ui-focus-guard')
    }
    await userEvent.tab()
    await landed('Passwords')
    await userEvent.tab()
    await landed('USB sticks')
    await userEvent.tab({ shift: true })
    await landed('Passwords')
    await userEvent.tab({ shift: true })
    await landed('Phishing')
    await userEvent.tab({ shift: true })
    await landed('Training')
    await userEvent.tab()
    await landed('Phishing')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Phishing' })).toBeNull())
    await expect(trigger).toHaveFocus()
  },
})

/** Tab goes from the last link back to the row. The panel closes when focus leaves the navigation. */
export const TabOut = meta.story({
  tags: ['test-only'],
  name: 'Tab leaves the panel',
  render: () => (
    <div className="flex gap-4">
      <Main />
      <Button variant="secondary">Sign out</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    canvas.getByRole('button', { name: 'Training' }).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('link', { name: 'Phishing' })).toBeVisible())
    for (const name of ['Phishing', 'Passwords', 'USB sticks', 'Help', 'Sign out']) {
      await userEvent.tab()
      await waitFor(() => expect(document.activeElement).toHaveAccessibleName(name))
    }
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Phishing' })).toBeNull())
  },
})

/** `defaultValue` opens a panel from the start. */
export const OpenAtFirst = meta.story({
  name: 'Open at first',
  tags: ['test-only'],
  render: () => <Main open="training" />,
  play: isOpen,
})

/** The same on a page from right to left. */
export const RightToLeft = Keyboard.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
