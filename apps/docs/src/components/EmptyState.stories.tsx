import { Button } from 'minerva-ui-lib/components/button'
import { Card } from 'minerva-ui-lib/components/card'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { InboxIcon } from 'minerva-ui-lib/icons'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** The title is a heading, and Tab reaches the next step. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvasElement.querySelector('[data-slot="empty-state-media"] svg')?.getBoundingClientRect().width).toBe(24)
  await expect(canvas.getByRole('heading', { name: 'No emails match this filter', level: 2 })).toBeVisible()
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Clear filter' })).toHaveFocus()
}

/** After a search or a filter that finds nothing. Say so, and offer the way back. */
export const OnPaper = meta.story({
  name: 'Nothing matches a filter',
  globals: { ground: 'paper' },
  render: () => (
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateMedia>
          <InboxIcon />
        </EmptyStateMedia>
        <EmptyStateTitle render={(props) => <h2 {...props} />}>No emails match this filter</EmptyStateTitle>
        <EmptyStateDescription>Try another state, or show all reported emails.</EmptyStateDescription>
      </EmptyStateHeader>
      <EmptyStateContent>
        <Button variant="secondary">Clear filter</Button>
      </EmptyStateContent>
    </EmptyState>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** Before there is anything to show. Say what will appear here. A step is only needed when there is one to take. */
export const InCard = meta.story({
  name: 'Nothing yet, in a card',
  render: () => (
    <Card>
      <EmptyState>
        <EmptyStateHeader>
          <EmptyStateTitle render={(props) => <h2 {...props} />}>No reported emails</EmptyStateTitle>
          <EmptyStateDescription>Emails your team reports appear here.</EmptyStateDescription>
        </EmptyStateHeader>
      </EmptyState>
    </Card>
  ),
})

/** The same message in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})
