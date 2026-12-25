import { Input } from 'minerva-ui-lib/components/input'
import { Label } from 'minerva-ui-lib/components/label'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Label',
  component: Label,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Names a control outside a `Field`. `htmlFor` is the id of the control, so a click on the label focuses it. */
export const OnPaper = meta.story({
  name: 'Linked by id',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <Label htmlFor="team">Team name</Label>
      <Input id="team" />
    </div>
  ),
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

/** When you have no id for the control: put the control inside the label. */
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

/** The label stays readable, so people know what is switched off. Write the reason below. */
export const DisabledControl = meta.story({
  name: 'Beside a disabled control',
  render: () => (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <Label htmlFor="set-team">Team name</Label>
      <Input id="set-team" disabled aria-describedby="set-team-reason" />
      <p id="set-team-reason" className="font-body text-label font-normal">
        Set by your organisation.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Team name' })).toBeDisabled()
    await expect(getComputedStyle(within(canvasElement).getByText('Team name')).opacity).toBe('1')
  },
})

/** For a control whose purpose is clear to people who see the page: `sr-only` hides the label and keeps it for screen readers. */
export const Hidden = meta.story({
  name: 'Only for screen readers',
  render: () => (
    <div className="w-72">
      <Label htmlFor="find-team" className="sr-only">
        Find a team
      </Label>
      <Input id="find-team" type="search" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('searchbox', { name: 'Find a team' })).toBeVisible()
    await expect(within(canvasElement).getByText('Find a team').getBoundingClientRect().width).toBe(1)
  },
})

/** The same label in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByText('Team name')).color).toBe('rgb(255, 255, 255)')
  },
})
