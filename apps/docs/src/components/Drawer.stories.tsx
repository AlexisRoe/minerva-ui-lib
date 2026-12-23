import { Button } from 'minerva-ui-lib/components/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  type DrawerProps,
  DrawerTitle,
  DrawerTrigger,
} from 'minerva-ui-lib/components/drawer'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Drawer',
  component: Drawer,
  // The drawer renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

function Findings({ findings = 3, showCloseButton, ...props }: DrawerProps & { findings?: number; showCloseButton?: boolean }) {
  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent showCloseButton={showCloseButton}>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 pl-5 font-body text-body font-light">
          {Array.from({ length: findings }, (_, i) => (
            <li key={`finding-${i + 1}`}>Finding {i + 1}: the address belongs to another domain.</li>
          ))}
        </ul>
        {showCloseButton === false && (
          <DrawerFooter>
            <DrawerClose render={<Button variant="secondary" />}>Close findings</DrawerClose>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  )
}

async function openWithKeyboard(canvasElement: HTMLElement): Promise<HTMLElement> {
  await userEvent.tab()
  await expect(within(canvasElement).getByRole('button', { name: 'View findings' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  return screen.findByRole('dialog', { name: 'Findings' })
}

const box = (element: HTMLElement) => {
  const { left, top, right, bottom } = element.getBoundingClientRect()
  return [left, top, right, bottom].map(Math.round)
}

/** Opens with the keyboard, keeps focus inside, closes on Escape and returns focus (spec 6.3). */
export const Keyboard = meta.story({
  name: 'Keyboard',
  render: () => <Findings swipeDirection="right" />,
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await expect(drawer).toHaveAccessibleDescription(/stand out/)
    // Focus starts on the panel, which shows no ring; the first Tab reaches the button.
    await waitFor(() => expect(drawer).toHaveFocus())
    await expect(getComputedStyle(drawer).outlineStyle).toBe('none')
    await userEvent.tab()
    await expect(within(drawer).getByRole('button', { name: 'Close' })).toHaveFocus()
    await userEvent.tab()
    await userEvent.tab()
    await expect(drawer.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(within(canvasElement).getByRole('button', { name: 'View findings' })).toHaveFocus()
  },
})

/** Each side story stays open, so axe and the contrast check run on it. */
export const Right = meta.story({
  name: 'Right, on Paper',
  globals: { ground: 'paper' },
  render: () => <Findings swipeDirection="right" />,
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await waitFor(() => expect(box(drawer).slice(1)).toEqual([0, window.innerWidth, window.innerHeight]))
  },
})

/** Without the X the drawer brings its own way out. */
export const WithoutCloseButton = meta.story({
  name: 'Without the X',
  render: () => <Findings swipeDirection="right" showCloseButton={false} />,
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await userEvent.click(within(drawer).getByRole('button', { name: 'Close findings' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

export const Left = meta.story({
  name: 'Left, on Midnight',
  globals: { ground: 'night' },
  render: () => <Findings swipeDirection="left" showSwipeHandle={true} />,
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(drawer).backgroundColor).toBe('rgb(21, 20, 46)')
    await waitFor(() => expect(box(drawer).slice(0, 2)).toEqual([0, 0]))
    await expect(box(drawer)[3]).toBe(window.innerHeight)
  },
})

export const Top = meta.story({
  name: 'Top, on Paper',
  globals: { ground: 'paper' },
  render: () => <Findings swipeDirection="up" showSwipeHandle={true} />,
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await waitFor(() => expect(box(drawer).slice(0, 3)).toEqual([0, 0, window.innerWidth]))
  },
})

/** The content is longer than the screen: it scrolls inside, and the page stays visible above. */
export const Bottom = meta.story({
  name: 'Bottom with long content, on Midnight',
  globals: { ground: 'night' },
  render: () => <Findings findings={60} showSwipeHandle={true} />,
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await waitFor(() => expect(box(drawer)).toEqual([0, 96, window.innerWidth, window.innerHeight]))
    const body = drawer.querySelector('[data-slot="drawer-body"]') as HTMLElement
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
    // The X keeps its place while the content scrolls, so the way out is always in sight.
    const close = within(drawer).getByRole('button', { name: 'Close' })
    const before = Math.round(close.getBoundingClientRect().top)
    // 16px below the 24px grip.
    await expect(before - Math.round(drawer.getBoundingClientRect().top)).toBe(40)
    body.scrollTop = 400
    await waitFor(() => expect(Math.round(close.getBoundingClientRect().top)).toBe(before))
    body.scrollTop = 0
  },
})

/** In development, a drawer without DrawerTitle logs an error that says how to fix it. */
export const MissingTitle = meta.story({
  name: 'Development error: no title',
  // For the tests only: the built Storybook is a production build, which logs nothing.
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>Open</DrawerTrigger>
      <DrawerContent aria-label="Untitled">
        <p>No title.</p>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    const error = console.error as unknown as { mock: { calls: unknown[][] }; mockClear: () => void }
    await waitFor(() => expect(error.mock.calls.flat().join(' ')).toContain('DrawerContent has no DrawerTitle'))
    error.mockClear()
    await userEvent.keyboard('{Escape}')
  },
})
