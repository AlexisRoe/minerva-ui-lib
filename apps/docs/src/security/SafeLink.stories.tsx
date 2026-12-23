import { SafeLink } from 'minerva-ui-lib/security'
import { expect, spyOn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/SafeLink',
  component: SafeLink,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** A bad value from an API response, the way it reaches a real app. */
const fromApi = { privacyUrl: 'javascript:alert(document.domain)' }

function Links() {
  return (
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
  )
}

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

/** Allowed links on Paper, and a blocked target that stays text. */
export const OnPaper = meta.story({
  name: 'Links on Paper',
  globals: { ground: 'paper' },
  render: () => <Links />,
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined)
    return () => warn.mockRestore()
  },
  play: async ({ canvasElement }) => checkLinks(canvasElement),
})

/** The same on Midnight. */
export const OnMidnight = meta.story({
  name: 'Links on Midnight',
  globals: { ground: 'night' },
  render: () => <Links />,
  beforeEach: () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => undefined)
    return () => warn.mockRestore()
  },
  play: async ({ canvasElement }) => checkLinks(canvasElement),
})
