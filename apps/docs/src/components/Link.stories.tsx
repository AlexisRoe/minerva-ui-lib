import { buttonVariants } from 'minerva-ui-lib/components/button'
import { Link } from 'minerva-ui-lib/components/link'
import type { ComponentProps } from 'react'
import { expect, fn, spyOn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Link',
  component: Link,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const navigate = fn()

/** Stands in for a router's link: it follows the click itself. */
function RouterLink({ to, ...props }: ComponentProps<'a'> & { to: string }) {
  return (
    <a
      {...props}
      href={to}
      onClick={(event) => {
        event.preventDefault()
        navigate(to)
      }}
    />
  )
}

async function underlined(canvasElement: HTMLElement): Promise<void> {
  const link = within(canvasElement).getByRole('link', { name: 'your reports' })
  await expect(getComputedStyle(link).textDecorationLine).toBe('underline')
  await userEvent.tab()
  await expect(link).toHaveFocus()
}

/** In running text: a page of the app, or a help address. The words name the destination. */
export const OnPaper = meta.story({
  name: 'In a sentence',
  globals: { ground: 'paper' },
  render: () => (
    <p className="max-w-sm font-body text-body text-foreground">
      The email is back in your inbox. See <Link href="/reports">your reports</Link>, or write to <Link href="mailto:help@example.com">help@example.com</Link>.
    </p>
  ),
  play: async ({ canvasElement }) => underlined(canvasElement),
})

/** A page outside the app that opens in a new tab. The words say so, because people do not expect it. */
export const NewTab = meta.story({
  name: 'In a new tab',
  render: () => (
    <Link href="https://example.com/help" target="_blank">
      Help pages (opens in a new tab)
    </Link>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /opens in a new tab/ })
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  },
})

/** When going to another page is the main next step. It looks like a button, and is still announced as a link. */
export const ButtonLook = meta.story({
  name: 'Looking like a button',
  render: () => (
    <Link href="/lessons" className={`${buttonVariants({ variant: 'primary' })} no-underline`}>
      Start the lesson
    </Link>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Start the lesson' })
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
    await expect(getComputedStyle(link).textDecorationLine).toBe('none')
  },
})

/** With React Router or another router: pass its link to `render`, so the page changes without loading again. */
export const Router = meta.story({
  name: 'With a router',
  render: () => (
    <Link href="/reports" render={(props) => <RouterLink {...props} to={props.href ?? '/'} />}>
      Your reports
    </Link>
  ),
  play: async ({ canvasElement }) => {
    navigate.mockClear()
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('link', { name: 'Your reports' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(navigate).toHaveBeenCalledExactlyOnceWith('/reports')
  },
})

/** What people see when the target is not allowed, for example after a mistake in a translation: text, and no link. */
export const Blocked = meta.story({
  name: 'Blocked target',
  render: () => <Link href="//evil.example/privacy">Privacy notice</Link>,
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined)
    return () => warn.mockRestore()
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('link')).toBeNull()
    await expect(canvas.getByText('Privacy notice')).toHaveAttribute('data-blocked')
  },
})

/** The same sentence in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })
