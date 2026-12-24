import { Button } from 'minerva-ui-lib/components/button'
import { Input } from 'minerva-ui-lib/components/input'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/SkipLink',
  component: SkipLink,
  parameters: { grounds: ['paper', 'night'] },
})

const skip = (canvasElement: HTMLElement) => within(canvasElement).getByRole('link', { name: 'Skip to main content' })

async function shown(canvasElement: HTMLElement): Promise<void> {
  await userEvent.tab()
  await expect(skip(canvasElement)).toHaveFocus()
}

/** On every page with a navigation, as the first thing in it. Press Tab in the example to see it. */
export const OnPaper = meta.story({
  name: 'To the main content',
  globals: { ground: 'paper' },
  render: () => (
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
  ),
  play: async ({ canvasElement }) => shown(canvasElement),
})

/** A second link, when people often want to go somewhere else, such as to a search. Each one has its own text. */
export const SecondTarget = meta.story({
  name: 'To a second target',
  render: () => (
    <div className="flex min-h-60 flex-col gap-6 p-6 font-body text-body text-foreground">
      <SkipLink targetId="reports" />
      <SkipLink targetId="find-report">Skip to search</SkipLink>
      <nav aria-label="Main" className="flex justify-end gap-2.5">
        <Button variant="secondary">Reports</Button>
        <Button variant="secondary">Training</Button>
      </nav>
      <main id="reports" className="flex flex-col items-start gap-4 rounded-xl">
        <Input id="find-report" aria-label="Search reports" type="search" />
        <p>12 emails reported.</p>
      </main>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('link', { name: 'Skip to search' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(within(canvasElement).getByRole('searchbox', { name: 'Search reports' })).toHaveFocus())
  },
})

/** Left visible, so axe and the contrast check run on it. */
export const OnMidnight = OnPaper.extend({
  tags: ['test-only'],
  name: 'Visible on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => shown(canvasElement),
})

/** Hidden at first. Tab shows it, Enter jumps over the navigation, and Tab goes on from there. */
export const Keyboard = OnPaper.extend({
  tags: ['test-only'],
  name: 'Keyboard',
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
