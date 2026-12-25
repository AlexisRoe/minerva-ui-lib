import { Field, FieldLabel } from 'minerva-ui-lib/components/field'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/SearchField',
  component: SearchField,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Searches what is on the page. The button to clear it appears with the first letter. */
export const OnPaper = meta.story({
  name: 'With a label',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Search the quarantine</FieldLabel>
        <SearchField />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('button')).toBeNull()
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search the quarantine' }), 'invoice')
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeVisible()
  },
})

/** Filters a list while people type. Say in a `role="status"` how many results there are, so everyone notices the change. */
export const Filtering = meta.story({
  name: 'Filtering a list',
  render: function Teams() {
    const [query, setQuery] = useState('')
    const teams = ['Finance', 'Legal', 'Sales', 'Support'].filter((team) => team.toLowerCase().includes(query.toLowerCase()))
    return (
      <div className="flex w-72 flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
        <SearchField aria-label="Search the teams" value={query} onValueChange={setQuery} />
        <p role="status" className="font-body text-label font-normal">
          Teams found: {teams.length}
        </p>
        <ul>
          {teams.map((team) => (
            <li key={team}>{team}</li>
          ))}
        </ul>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search the teams' }), 'al')
    await expect(canvas.getByRole('status')).toHaveTextContent('Teams found: 2')
    await expect(canvas.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Legal', 'Sales'])
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
  },
})

/** When there is nothing to search yet, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <SearchField aria-label="Search the quarantine" defaultValue="invoice" disabled aria-describedby="search-reason" />
      <p id="search-reason" className="font-body text-label font-normal">
        Connect a mailbox first.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('searchbox', { name: 'Search the quarantine' })).toBeDisabled()
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
})

/** In a toolbar there is no room for a label, so `aria-label` gives the name. The same on the light ground. */
export const OnMidnight = meta.story({
  name: 'In a toolbar, dark',
  globals: { ground: 'night' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <SearchField aria-label="Search the findings" defaultValue="sender" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('searchbox', { name: 'Search the findings' })).toHaveValue('sender')
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeVisible()
  },
})

const onValueChange = fn()

/** The clear button appears with the first letter, has a name, and gives the focus back. */
export const Clearing = meta.story({
  name: 'Cleared with the keyboard',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Search the quarantine</FieldLabel>
        <SearchField onValueChange={onValueChange} />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    onValueChange.mockClear()
    const canvas = within(canvasElement)
    const input = canvas.getByRole('searchbox', { name: 'Search the quarantine' })
    await expect(canvas.queryByRole('button')).toBeNull()
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.keyboard('invoice')
    await expect(onValueChange).toHaveBeenLastCalledWith('invoice')
    await userEvent.tab()
    const clear = canvas.getByRole('button', { name: 'Clear search' })
    await expect(clear).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue('')
    await expect(onValueChange).toHaveBeenLastCalledWith('')
    await expect(input).toHaveFocus()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
})
