import { Badge } from 'minerva-ui-lib/components/badge'
import { Stack } from 'minerva-ui-lib/components/stack'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Stack',
  component: Stack,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <Stack gap="2xl" className="w-72 font-body text-label font-light">
      <Stack render={<ul aria-label="Reports" />}>
        <li>12 emails reported</li>
        <li>3 were suspicious</li>
      </Stack>
      <Stack direction="row" gap="sm" data-testid="row">
        {['Finance', 'Legal', 'People', 'Security', 'Support', 'Sales'].map((team) => (
          <Badge key={team} variant="secondary">
            {team}
          </Badge>
        ))}
      </Stack>
    </Stack>
  )
}

/** A real list with 10px between its items, and a row that wraps with 8px. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const list = canvas.getByRole('list', { name: 'Reports' })
  await expect(getComputedStyle(list).rowGap).toBe('10px')
  await expect(getComputedStyle(list).flexDirection).toBe('column')
  const row = canvas.getByTestId('row')
  await expect(getComputedStyle(row).columnGap).toBe('8px')
  await expect(row.getBoundingClientRect().height).toBeGreaterThan(40)
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})
