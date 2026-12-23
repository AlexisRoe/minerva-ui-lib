import { Link } from 'minerva-ui-lib/components/link'
import type { ComponentProps } from 'react'
import { expect, fn, spyOn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Link',
  component: Link,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Sentence() {
  return (
    <p className="max-w-sm font-body text-body text-foreground">
      The email is back in your inbox. See <Link href="/reports">your reports</Link>, or write to <Link href="mailto:help@example.com">help@example.com</Link>.
    </p>
  )
}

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

export const OnPaper = meta.story({
  name: 'In a sentence on Paper',
  globals: { ground: 'paper' },
  render: () => <Sentence />,
  play: async ({ canvasElement }) => underlined(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'In a sentence on Midnight',
  globals: { ground: 'night' },
  render: () => <Sentence />,
  play: async ({ canvasElement }) => underlined(canvasElement),
})

/** Tab reaches the link and Enter follows it, through the app's router. */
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

/** A target that fails the check is text: no link, no focus. */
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
