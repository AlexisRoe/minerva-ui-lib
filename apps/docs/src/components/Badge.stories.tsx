import { Badge } from 'minerva-ui-lib/components/badge'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** An inline element with small text. */
async function check(canvasElement: HTMLElement): Promise<void> {
  for (const badge of within(canvasElement).getAllByText('In quarantine')) {
    await expect(badge.tagName).toBe('SPAN')
    await expect(getComputedStyle(badge).fontSize).toBe('12px')
  }
}

/** Most badges: a state in words, or a category. */
export const Secondary = meta.story({
  render: () => <Badge variant="secondary">In quarantine</Badge>,
})

/** The one badge in a view that should be seen first, such as a count of new things. */
export const Default = meta.story({
  render: () => <Badge>3 new</Badge>,
})

/** The quietest: a category that helps to sort, or a plain fact such as a licence or a version. */
export const Outline = meta.story({
  render: () => <Badge variant="outline">Newsletter</Badge>,
})

/** Several badges on one thing. As a real list, screen readers say how many there are. */
export const AsListItem = meta.story({
  name: 'As a list item',
  render: () => (
    <ul className="flex gap-2.5">
      <Badge variant="secondary" render={<li />}>
        Phishing
      </Badge>
      <Badge variant="secondary" render={<li />}>
        Passwords
      </Badge>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(2)
  },
})

/** Every variant on Midnight, on the ground and on a card. None of them is violet: that marks the step Minerva suggests. */
export const OnMidnight = meta.story({
  name: 'Variants on Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2.5 px-6">
        <Badge>3 new</Badge>
        <Badge variant="secondary">In quarantine</Badge>
        <Badge variant="outline">Newsletter</Badge>
      </div>
      <div className="flex gap-2.5 rounded-xl bg-card p-6 shadow-card">
        <Badge>3 new</Badge>
        <Badge variant="secondary">In quarantine</Badge>
        <Badge variant="outline">Newsletter</Badge>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnPaper = OnMidnight.extend({
  name: 'Variants on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  play: async ({ canvasElement }) => check(canvasElement),
})
