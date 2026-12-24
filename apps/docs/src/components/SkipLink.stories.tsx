import { Button } from 'minerva-ui-lib/components/button'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/SkipLink',
  component: SkipLink,
  parameters: { grounds: ['paper', 'night'] },
})

function Page() {
  return (
    <div className="flex min-h-60 flex-col gap-6 p-6 font-body text-body text-foreground">
      <SkipLink targetId="content" />
      <nav aria-label="Main" className="flex justify-end gap-2.5">
        <Button variant="secondary">Reports</Button>
        <Button variant="secondary">Training</Button>
      </nav>
      <main id="content" className="flex flex-col items-start gap-4 rounded-xl">
        <p>Press Tab to see the link.</p>
        <Button>Report email</Button>
      </main>
    </div>
  )
}

const skip = (canvasElement: HTMLElement) => within(canvasElement).getByRole('link', { name: 'Skip to main content' })

/** Hidden at first. Tab shows it, Enter jumps over the navigation, and Tab goes on from there. */
export const Keyboard = meta.story({
  name: 'Keyboard',
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const link = skip(canvasElement)
    await expect(link.getBoundingClientRect().width).toBeLessThanOrEqual(1)
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(36)
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('main')).toHaveFocus())
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Report email' })).toHaveFocus()
  },
})

async function shown(canvasElement: HTMLElement): Promise<void> {
  await userEvent.tab()
  await expect(skip(canvasElement)).toHaveFocus()
}

/** Left visible, so axe and the contrast check run on it. */
export const OnPaper = meta.story({
  name: 'Visible on Paper',
  globals: { ground: 'paper' },
  render: () => <Page />,
  play: async ({ canvasElement }) => shown(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'Visible on Midnight',
  globals: { ground: 'night' },
  render: () => <Page />,
  play: async ({ canvasElement }) => shown(canvasElement),
})

/** Without a target the link leads nowhere, which is an error in development. */
export const MissingTarget = meta.story({
  name: 'Development error',
  tags: ['!dev', 'test-only'],
  render: () => <SkipLink targetId="nowhere" />,
  play: async () => {
    await userEvent.tab()
    const error = console.error as unknown as { mock: { calls: unknown[][] }; mockClear: () => void }
    await waitFor(() => expect(error.mock.calls.flat().join(' ')).toContain('no element has the id "nowhere"'))
    error.mockClear()
  },
})
