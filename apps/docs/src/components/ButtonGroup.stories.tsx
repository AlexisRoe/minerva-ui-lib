import { Button } from 'minerva-ui-lib/components/button'
import { ButtonGroup, ButtonGroupSeparator } from 'minerva-ui-lib/components/button-group'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/ButtonGroup',
  component: ButtonGroup,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Email">
        <Button variant="secondary">Previous</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Next</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Size" orientation="vertical">
        <Button variant="secondary">Larger</Button>
        <ButtonGroupSeparator orientation="horizontal" />
        <Button variant="secondary">Smaller</Button>
      </ButtonGroup>
    </div>
  )
}

/** Named groups, round only at their outer corners, and Tab stops at every button. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('group', { name: 'Email' })).toBeVisible()
  const corners = (name: string) => getComputedStyle(canvas.getByRole('button', { name })).borderRadius
  await expect(corners('Previous')).toBe('12px 0px 0px 12px')
  await expect(corners('Next')).toBe('0px 12px 12px 0px')
  await expect(corners('Larger')).toBe('12px 12px 0px 0px')
  await expect(corners('Smaller')).toBe('0px 0px 12px 12px')
  for (const name of ['Previous', 'Next', 'Larger', 'Smaller']) {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name })).toHaveFocus()
  }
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
