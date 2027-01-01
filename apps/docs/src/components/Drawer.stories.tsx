import { Button } from 'minerva-ui-lib/components/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from 'minerva-ui-lib/components/drawer'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Drawer',
  component: Drawer,
  // The drawer renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

/** More than fits on one screen. */
const findings = Array.from({ length: 60 }, (_, i) => `Finding ${i + 1}: the address belongs to another domain.`)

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

/** Details of one thing in a list, beside the page. The most common side on a wide screen. */
export const Right = meta.story({
  name: 'From the right',
  globals: { ground: 'light' },
  render: () => (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 ps-5 font-body text-body font-normal">
          <li>The address belongs to another domain.</li>
          <li>The link leads to a page that was made yesterday.</li>
          <li>The email asks for a password.</li>
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await waitFor(() => expect(box(drawer).slice(1)).toEqual([0, window.innerWidth, window.innerHeight]))
  },
})

/** For what belongs to the left of the page, such as a list of sections or filters. */
export const LeftOnPaper = meta.story({
  name: 'From the left',
  globals: { ground: 'light' },
  render: () => (
    <Drawer swipeDirection="left">
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 ps-5 font-body text-body font-normal">
          <li>The address belongs to another domain.</li>
          <li>The link leads to a page that was made yesterday.</li>
          <li>The email asks for a password.</li>
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await waitFor(() => expect(box(drawer).slice(0, 2)).toEqual([0, 0]))
  },
})

/** For something that belongs to the top of the page, such as a notice from the header. */
export const Top = meta.story({
  name: 'From the top',
  globals: { ground: 'light' },
  render: () => (
    <Drawer swipeDirection="up" showSwipeHandle>
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 ps-5 font-body text-body font-normal">
          <li>The address belongs to another domain.</li>
          <li>The link leads to a page that was made yesterday.</li>
          <li>The email asks for a password.</li>
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await waitFor(() => expect(box(drawer).slice(0, 3)).toEqual([0, 0, window.innerWidth]))
  },
})

/** When the drawer brings its own way out. Never leave both away: not everybody can swipe. */
export const WithoutCloseButton = meta.story({
  name: 'Without the X',
  render: () => (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent showCloseButton={false}>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 ps-5 font-body text-body font-normal">
          <li>The address belongs to another domain.</li>
          <li>The link leads to a page that was made yesterday.</li>
          <li>The email asks for a password.</li>
        </ul>
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>Close findings</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await userEvent.click(within(drawer).getByRole('button', { name: 'Close findings' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** For phones: easy to reach with a thumb, with a grip to drag. Long content scrolls inside. */
export const Bottom = meta.story({
  name: 'From the bottom, with long content, dark',
  globals: { ground: 'dark' },
  render: () => (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 ps-5 font-body text-body font-normal">
          {findings.map((finding) => (
            <li key={finding}>{finding}</li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  ),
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

/** The panel on the dark ground, on the left. Left open for the contrast check. */
export const Left = meta.story({
  tags: ['test-only'],
  name: 'Left, dark',
  globals: { ground: 'dark' },
  render: () => (
    <Drawer swipeDirection="left" showSwipeHandle>
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex list-disc flex-col gap-2 ps-5 font-body text-body font-normal">
          <li>The address belongs to another domain.</li>
          <li>The link leads to a page that was made yesterday.</li>
          <li>The email asks for a password.</li>
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const drawer = await openWithKeyboard(canvasElement)
    await expect(getComputedStyle(drawer).backgroundColor).toBe('rgb(20, 20, 20)')
    await waitFor(() => expect(box(drawer).slice(0, 2)).toEqual([0, 0]))
    await expect(box(drawer)[3]).toBe(window.innerHeight)
  },
})

/** Opens with the keyboard, keeps focus inside, closes on Escape and returns focus. */
export const Keyboard = Right.extend({
  tags: ['test-only'],
  name: 'Keyboard',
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

/** In development, a drawer without DrawerTitle logs an error that says how to fix it. */
export const MissingTitle = meta.story({
  name: 'Development error: no title',
  // For the tests only: the built Storybook is a production build, which logs nothing.
  tags: ['!dev', 'test-only'],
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

/** Where the line of text ends: at the right, and at the left in a language from right to left. Most drawers want this side. */
export const End = meta.story({
  name: 'At the end of the line',
  render: () => (
    <Drawer swipeDirection="end" showSwipeHandle>
      <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Findings</DrawerTitle>
          <DrawerDescription>These things stand out in this email.</DrawerDescription>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement, globals }) => {
    const drawer = await openWithKeyboard(canvasElement)
    const rtl = globals.direction === 'rtl'
    await waitFor(() => expect(box(drawer)[rtl ? 0 : 2]).toBe(rtl ? 0 : window.innerWidth))
    // The grip stands at the inner edge, and the X at the end of the title.
    const [left = 0, , right = 0] = box(drawer)
    const [grip = 0] = box(drawer.querySelector('[data-slot=drawer-swipe-handle]') as HTMLElement)
    const [close = 0] = box(within(drawer).getByRole('button', { name: 'Close' }))
    await expect(grip).toBeCloseTo(rtl ? right - 26 : left, -1)
    await expect(close < (left + right) / 2).toBe(rtl)
  },
})

/** The same on a page from right to left. */
export const EndRightToLeft = End.extend({ name: 'At the end, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })

/** Keyboard and focus on a page from right to left. */
export const KeyboardRightToLeft = Keyboard.extend({ name: 'Keyboard, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
