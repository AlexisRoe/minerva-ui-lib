import { Button } from 'minerva-ui-lib/components/button'
import { Card } from 'minerva-ui-lib/components/card'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function NoMatches() {
  return (
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateMedia>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M2.5 5.5h15v10h-15zM2.5 6l7.5 5.5 7.5-5.5" />
          </svg>
        </EmptyStateMedia>
        <EmptyStateTitle render={(props) => <h2 {...props} />}>No emails match this filter</EmptyStateTitle>
        <EmptyStateDescription>Try another state, or show all reported emails.</EmptyStateDescription>
      </EmptyStateHeader>
      <EmptyStateContent>
        <Button variant="secondary">Clear filter</Button>
      </EmptyStateContent>
    </EmptyState>
  )
}

/** The title is a heading, and Tab reaches the next step. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('heading', { name: 'No emails match this filter', level: 2 })).toBeVisible()
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Clear filter' })).toHaveFocus()
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <NoMatches />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <NoMatches />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const InCard = meta.story({
  name: 'In a card',
  render: () => (
    <Card>
      <NoMatches />
    </Card>
  ),
})
