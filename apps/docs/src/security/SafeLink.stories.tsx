import { SafeLink } from 'minerva-ui-lib/security'
import { MemoryRouter, Link as RouterLink } from 'react-router'
import { expect, spyOn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/SafeLink',
  component: SafeLink,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** A bad value from an API response, the way it reaches a real app. */
const fromApi = { privacyUrl: 'javascript:alert(document.domain)' }

async function checkLinks(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const links = canvas.getAllByRole('link')
  await expect(links.map((l) => l.textContent)).toEqual(['Your reports', 'help@example.com', 'Privacy notice'])
  await expect(canvas.getByRole('link', { name: 'Privacy notice' })).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(canvas.getByRole('link', { name: 'Your reports' })).not.toHaveAttribute('rel')
  await expect(canvas.getByText('Blocked target').tagName).toBe('SPAN')
  // Underlined, so a link never depends on colour alone (spec 6.1, rule 6).
  await expect(getComputedStyle(links[0] as Element).textDecorationLine).toBe('underline')
  // Tab reaches the three links in order and skips the blocked one.
  for (const link of links) {
    await userEvent.tab()
    await expect(link).toHaveFocus()
  }
  await userEvent.tab()
  await expect(canvasElement.contains(document.activeElement)).toBe(false)
}

/** For the links of your app: a page, an email address, another site. The last target came from an API and is refused, so it stays text. */
export const OnPaper = meta.story({
  name: 'Allowed and refused targets on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <ul className="flex w-80 flex-col gap-3 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card">
      <li>
        <SafeLink href="/reports">Your reports</SafeLink>
      </li>
      <li>
        <SafeLink href="mailto:help@example.com">help@example.com</SafeLink>
      </li>
      <li>
        <SafeLink href="https://example.com/privacy">Privacy notice</SafeLink>
      </li>
      <li>
        {/* A javascript: URL from the API: renders as text. */}
        <SafeLink href={fromApi.privacyUrl}>Blocked target</SafeLink>
      </li>
    </ul>
  ),
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined)
    return () => warn.mockRestore()
  },
  play: async ({ canvasElement }) => checkLinks(canvasElement),
})

/** In an app with a router, so a link opens without a reload. The router gets the checked `href`. */
export const WithRouter = meta.story({
  name: 'With React Router',
  render: () => (
    <SafeLink href="/reports" render={(props) => <RouterLink {...props} to={props.href ?? '/'} />}>
      Your reports
    </SafeLink>
  ),
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Your reports' })).toHaveAttribute('href', '/reports')
  },
})

/** For a part of the same page, such as the sections of a website with one page. */
export const SamePage = meta.story({
  name: 'A part of the same page',
  render: () => (
    <div className="flex w-80 flex-col gap-3 font-body text-body text-foreground">
      <SafeLink href="#findings">Findings</SafeLink>
      <p id="findings">The address of the sender is new.</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Findings' })
    await expect(link).toHaveAttribute('href', '#findings')
    await expect(link).not.toHaveAttribute('rel')
  },
})

/** The same links on Midnight. */
export const OnMidnight = OnPaper.extend({ name: 'Allowed and refused targets on Midnight', globals: { ground: 'night' } })

/** An element with its own `href` would go around the check, so it is refused too. */
export const OwnHref = meta.story({
  name: 'An element with its own href',
  tags: ['test-only'],
  render: () => (
    <SafeLink href="/reports" render={<a href="https://evil.example/">Your reports</a>}>
      Your reports
    </SafeLink>
  ),
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined)
    return () => warn.mockRestore()
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).toBeNull()
    await expect(canvas.getByText('Your reports')).toHaveAttribute('data-blocked')
  },
})
