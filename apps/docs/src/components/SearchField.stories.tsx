import { Field, FieldLabel } from 'minerva-ui-lib/components/field'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/SearchField',
  component: SearchField,
  args: { onValueChange: fn() },
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** The clear button appears with the first letter, has a name, and gives the focus back. */
export const OnPaper = meta.story({
  name: 'SearchField on Paper',
  globals: { ground: 'paper' },
  render: (args) => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Search the quarantine</FieldLabel>
        <SearchField {...args} />
      </Field>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('searchbox', { name: 'Search the quarantine' })
    await expect(canvas.queryByRole('button')).toBeNull()
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.keyboard('invoice')
    await expect(args.onValueChange).toHaveBeenLastCalledWith('invoice')
    await userEvent.tab()
    const clear = canvas.getByRole('button', { name: 'Clear search' })
    await expect(clear).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue('')
    await expect(args.onValueChange).toHaveBeenLastCalledWith('')
    await expect(input).toHaveFocus()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
})

/** In a toolbar without a visible label, `aria-label` gives the name. */
export const OnMidnight = meta.story({
  name: 'SearchField on Midnight',
  globals: { ground: 'night' },
  render: (args) => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <SearchField {...args} aria-label="Search the findings" defaultValue="sender" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('searchbox', { name: 'Search the findings' })).toHaveValue('sender')
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeVisible()
  },
})

/** Disabled: no clear button, and a written reason (spec 5.3). */
export const Disabled = meta.story({
  render: (args) => (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <SearchField {...args} aria-label="Search the quarantine" defaultValue="invoice" disabled />
      <p className="font-body text-label font-light">Connect a mailbox first.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('searchbox', { name: 'Search the quarantine' })).toBeDisabled()
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
})
