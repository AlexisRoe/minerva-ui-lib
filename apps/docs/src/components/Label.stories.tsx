import { Input } from 'minerva-ui-lib/components/input'
import { Label } from 'minerva-ui-lib/components/label'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Label',
  component: Label,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Labelled({ disabled = false }: { disabled?: boolean }) {
  return (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <Label htmlFor="team">Team name</Label>
      <Input id="team" disabled={disabled} />
      {disabled ? <p className="font-body text-label font-light">Set by your organisation.</p> : null}
    </div>
  )
}

/** Linked with `htmlFor`: a click on the label focuses the control. */
export const OnPaper = meta.story({
  name: 'Label on Paper',
  globals: { ground: 'paper' },
  render: () => <Labelled />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Team name' })
    const label = within(canvasElement).getByText('Team name')
    await expect(getComputedStyle(label).fontSize).toBe('14px')
    await expect(getComputedStyle(label).fontWeight).toBe('300')
    await expect(getComputedStyle(label).color).toBe('rgb(36, 36, 36)')
    await userEvent.click(label)
    await expect(input).toHaveFocus()
    input.blur()
    // The label is not a stop of its own: Tab goes to the control.
    await userEvent.tab()
    await expect(input).toHaveFocus()
  },
})

/** On Night Card. */
export const OnMidnight = meta.story({
  name: 'Label on Midnight',
  globals: { ground: 'night' },
  render: () => <Labelled />,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByText('Team name')).color).toBe('rgb(255, 255, 255)')
  },
})

/** Wrapped around the control, so no id is needed. */
export const Wrapping = meta.story({
  name: 'Label around the control',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Label>
        Team
        <Input name="team" />
      </Label>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Team' })).toBeVisible()
  },
})

/** Only the control dims: the label and the written reason stay readable (spec 5.3). */
export const DisabledControl = meta.story({
  name: 'Beside a disabled control',
  render: () => <Labelled disabled />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Team name' })).toBeDisabled()
    await expect(getComputedStyle(within(canvasElement).getByText('Team name')).opacity).toBe('1')
  },
})
