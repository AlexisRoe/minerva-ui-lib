import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const labels: Record<BadgeVariant, string> = { default: '3 new', secondary: 'In quarantine', outline: 'Newsletter' }

/** Every variant, on the ground and on a card. */
function Badges() {
  const row = (Object.keys(labels) as BadgeVariant[]).map((variant) => (
    <Badge key={variant} variant={variant}>
      {labels[variant]}
    </Badge>
  ))
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2.5 px-6">{row}</div>
      <div className="flex gap-2.5 rounded-xl bg-card p-6 shadow-card">{row}</div>
    </div>
  )
}

async function check(canvasElement: HTMLElement): Promise<void> {
  for (const badge of within(canvasElement).getAllByText('In quarantine')) {
    await expect(badge.tagName).toBe('SPAN')
    await expect(getComputedStyle(badge).fontSize).toBe('12px')
  }
}

export const OnPaper = meta.story({
  name: 'Variants on Paper',
  globals: { ground: 'paper' },
  render: () => <Badges />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'Variants on Midnight',
  globals: { ground: 'night' },
  render: () => <Badges />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** As another element, here a list item. */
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
