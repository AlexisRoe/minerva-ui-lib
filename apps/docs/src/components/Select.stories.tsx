import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  // The list renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['paper', 'night'], a11y: { context: 'body' } },
})

const teams = [
  { value: 'finance', label: 'Finance' },
  { value: 'sales', label: 'Sales' },
  { value: 'support', label: 'Support' },
]

function TeamSelect({ invalid = false, disabled = false }: { invalid?: boolean; disabled?: boolean }) {
  return (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid={invalid} disabled={disabled} name="team">
        <FieldLabel nativeLabel={false} render={<div />}>
          Team
        </FieldLabel>
        <Select items={teams}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a team" />
          </SelectTrigger>
          <SelectContent>
            {teams.map((team) => (
              <SelectItem key={team.value} value={team.value}>
                {team.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>{disabled ? 'Your organisation has one team.' : 'The summary covers this team.'}</FieldDescription>
        <FieldError>Choose a team.</FieldError>
      </Field>
    </div>
  )
}

/** Opens with the keyboard, moves with the arrows, chooses with Enter, closes on Escape. */
export const OnPaper = meta.story({
  name: 'Select on Paper',
  globals: { ground: 'paper' },
  render: () => <TeamSelect />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Team' })
    await expect(trigger).toHaveAccessibleDescription('The summary covers this team.')
    await expect(trigger).toHaveTextContent('Choose a team')
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await expect(getComputedStyle(trigger).outlineWidth).toBe('2px')
    await userEvent.keyboard('{Enter}')
    await screen.findByRole('listbox')
    const finance = screen.getByRole('option', { name: 'Finance' })
    await waitFor(() => expect(finance).toHaveFocus())
    await expect(getComputedStyle(finance).outlineStyle).toBe('solid')
    await expect(getComputedStyle(finance).backgroundColor).toBe('rgb(234, 234, 235)')
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('option', { name: 'Sales' })).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    await expect(trigger).toHaveTextContent('Sales')
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(await screen.findByRole('option', { name: 'Sales' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    await expect(trigger).toHaveTextContent('Sales')
  },
})

function Grouped() {
  return (
    <Select items={{ ...Object.fromEntries(teams.map((t) => [t.value, t.label])), all: 'All teams' }} defaultValue="all">
      <SelectTrigger aria-label="Team" className="w-60">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All teams</SelectItem>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Teams</SelectLabel>
          {teams.map((team) => (
            <SelectItem key={team.value} value={team.value} disabled={team.value === 'support'}>
              {team.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

async function openGrouped(canvasElement: HTMLElement): Promise<void> {
  within(canvasElement).getByRole('combobox', { name: 'Team' }).focus()
  await userEvent.keyboard('{Enter}')
  await screen.findByRole('listbox')
  // Wait for the fade, so the contrast check sees the final colours.
  await waitFor(() => expect(getComputedStyle(document.querySelector('[data-slot="select-content"]') as Element).opacity).toBe('1'))
  await expect(screen.getByRole('group', { name: 'Teams' })).toBeVisible()
}

/** Left open, so axe and the contrast check run on the list. A group, a separator, a disabled option. */
export const OpenOnPaper = meta.story({
  name: 'Open on Paper',
  globals: { ground: 'paper' },
  render: () => <Grouped />,
  play: async ({ canvasElement }) => {
    await openGrouped(canvasElement)
    await expect(screen.getByRole('option', { name: 'Support' })).toHaveAttribute('aria-disabled', 'true')
  },
})

/** On Midnight the list is Night Card with a hairline ring. */
export const OpenOnMidnight = meta.story({
  name: 'Open on Midnight',
  globals: { ground: 'night' },
  render: () => <Grouped />,
  play: async ({ canvasElement }) => {
    await openGrouped(canvasElement)
    const popup = document.querySelector('[data-slot="select-content"]') as HTMLElement
    await expect(getComputedStyle(popup).backgroundColor).toBe('rgb(21, 20, 46)')
    // The focused option shows the night ring.
    const all = screen.getByRole('option', { name: 'All teams' })
    await waitFor(() => expect(all).toHaveFocus())
    await expect(getComputedStyle(all).boxShadow).toContain('rgb(194, 146, 255) 0px 0px 0px 4px')
  },
})

/** Invalid: the same ring and message as Input (ADR 0023). */
export const Invalid = meta.story({
  render: () => <TeamSelect invalid />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Team' })
    await expect(trigger).toHaveAttribute('aria-invalid', 'true')
    await expect(trigger).toHaveAccessibleDescription(/Check this: Choose a team/)
    await expect(getComputedStyle(trigger).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
  },
})

/** Disabled, with the written reason (spec 5.3). */
export const Disabled = meta.story({
  render: () => <TeamSelect disabled />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Team' })
    await expect(trigger).toHaveAccessibleDescription(/one team/)
    await userEvent.click(trigger, { pointerEventsCheck: 0 })
    await expect(screen.queryByRole('listbox')).toBeNull()
  },
})
