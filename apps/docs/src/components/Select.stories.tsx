import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  // The list renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

const teams = [
  { value: 'finance', label: 'Finance' },
  { value: 'sales', label: 'Sales' },
  { value: 'support', label: 'Support' },
]

async function openGrouped(canvasElement: HTMLElement): Promise<void> {
  within(canvasElement).getByRole('combobox', { name: 'Team' }).focus()
  await userEvent.keyboard('{Enter}')
  await screen.findByRole('listbox')
  // Wait for the fade, so the contrast check sees the final colours.
  await waitFor(() => expect(getComputedStyle(document.querySelector('[data-slot="select-content"]') as Element).opacity).toBe('1'))
  await expect(screen.getByRole('group', { name: 'Teams' })).toBeVisible()
}

/** One choice in a form, from more options than you want to show at once. */
export const OnPaper = meta.story({
  name: 'In a form',
  globals: { ground: 'light' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="team">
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
        <FieldDescription>The summary covers this team.</FieldDescription>
      </Field>
    </div>
  ),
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
    await expect(getComputedStyle(finance).backgroundColor).toBe('rgb(230, 230, 230)')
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

/** A longer list, sorted into groups. An option people cannot choose now stays visible. */
export const OpenOnPaper = meta.story({
  name: 'Groups',
  globals: { ground: 'light' },
  render: () => (
    <Select items={[{ value: 'all', label: 'All teams' }, ...teams]} defaultValue="all">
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
  ),
  play: async ({ canvasElement }) => {
    await openGrouped(canvasElement)
    await expect(screen.getByRole('option', { name: 'Support' })).toHaveAttribute('aria-disabled', 'true')
  },
})

/** When several answers are right, such as the teams a summary covers. The list stays open while people choose. */
export const Multiple = meta.story({
  name: 'Several choices',
  render: () => (
    <Select items={teams} multiple defaultValue={['finance']}>
      <SelectTrigger aria-label="Teams" className="w-60">
        <SelectValue placeholder="Choose teams" />
      </SelectTrigger>
      <SelectContent>
        {teams.map((team) => (
          <SelectItem key={team.value} value={team.value}>
            {team.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Teams' })
    await expect(trigger).toHaveTextContent('Finance')
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('option', { name: 'Sales' }))
    await waitFor(() => expect(screen.getByRole('listbox')).toBeVisible())
    await expect(trigger).toHaveTextContent('Finance, Sales')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
  },
})

/** When the choice is missing or wrong. The message says what to do. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="team" invalid>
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
        <FieldDescription>The summary covers this team.</FieldDescription>
        <FieldError>Choose a team.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Team' })
    await expect(trigger).toHaveAttribute('aria-invalid', 'true')
    await expect(trigger).toHaveAccessibleDescription(/Check this: Choose a team/)
    await expect(getComputedStyle(trigger).boxShadow).toBe('rgb(200, 30, 30) 0px 0px 0px 2px inset')
  },
})

/** When there is nothing to choose, with the reason below it. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="team" disabled>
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
        <FieldDescription>Your organisation has one team.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Team' })
    await expect(trigger).toHaveAccessibleDescription(/one team/)
    await userEvent.click(trigger, { pointerEventsCheck: 0 })
    await expect(screen.queryByRole('listbox')).toBeNull()
  },
})

/** The list in the dark mode. */
export const OpenOnMidnight = OpenOnPaper.extend({
  name: 'Groups, dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    await openGrouped(canvasElement)
    const popup = document.querySelector('[data-slot="select-content"]') as HTMLElement
    await expect(getComputedStyle(popup).backgroundColor).toBe('rgb(20, 20, 20)')
    // The focused option shows the night ring.
    const all = screen.getByRole('option', { name: 'All teams' })
    await waitFor(() => expect(all).toHaveFocus())
    await expect(getComputedStyle(all).boxShadow).toContain('rgb(255, 255, 255) 0px 0px 0px 4px')
  },
})

/** The same on a page from right to left. */
export const RightToLeft = OpenOnPaper.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
