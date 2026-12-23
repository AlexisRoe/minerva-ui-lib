import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/ToggleGroup',
  component: ToggleGroup,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex flex-col gap-6">
      <ToggleGroup aria-label="Period" defaultValue={['week']}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Teams" multiple variant="outline" defaultValue={['legal']}>
        <ToggleGroupItem value="finance">Finance</ToggleGroupItem>
        <ToggleGroupItem value="legal">Legal</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

/** Tab stops once at each group, the arrow keys move inside, and one or several can be on. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const pressed = (group: string) =>
    within(canvas.getByRole('group', { name: group }))
      .queryAllByRole('button', { pressed: true })
      .map((b) => b.textContent)
  const button = (name: string) => canvas.getByRole('button', { name })
  await userEvent.tab()
  await waitFor(() => expect(canvas.getByRole('group', { name: 'Period' }).contains(document.activeElement)).toBe(true))
  button('Week').focus()
  await userEvent.keyboard('{ArrowRight}')
  await waitFor(() => expect(button('Month')).toHaveFocus())
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(pressed('Period')).toEqual(['Month']))
  await userEvent.tab()
  await waitFor(() => expect(canvas.getByRole('group', { name: 'Teams' }).contains(document.activeElement)).toBe(true))
  button('Finance').focus()
  await userEvent.keyboard(' ')
  await waitFor(() => expect(pressed('Teams')).toEqual(['Finance', 'Legal']))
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
