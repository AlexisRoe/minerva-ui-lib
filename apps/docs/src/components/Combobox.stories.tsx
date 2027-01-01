import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from 'minerva-ui-lib/components/combobox'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Combobox',
  component: Combobox,
  // The list renders in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

const domains = ['example.com', 'example.net', 'example.org', 'mail.example.com']

const groups = [
  { value: 'Internal', items: ['example.com', 'mail.example.com'] },
  { value: 'External', items: ['example.net', 'example.org'] },
]

async function openGrouped(canvasElement: HTMLElement): Promise<void> {
  await userEvent.click(await within(canvasElement).findByRole('button', { name: 'Show options' }))
  await screen.findByRole('listbox')
  // Wait for the fade, so the contrast check sees the final colours.
  await waitFor(() => expect(getComputedStyle(document.querySelector('[data-slot="combobox-content"]') as Element).opacity).toBe('1'))
  await expect(screen.getByRole('group', { name: 'External' })).toBeVisible()
  await expect(screen.getByRole('option', { name: 'example.net' })).toHaveAttribute('aria-selected', 'true')
}

/** One choice from a list that is too long to read. People type a few letters and pick. */
export const OnPaper = meta.story({
  name: 'In a form',
  globals: { ground: 'light' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="domain">
        <FieldLabel>Sender domain</FieldLabel>
        <Combobox items={domains}>
          <ComboboxInput showClear placeholder="Type to search" />
          <ComboboxContent>
            <ComboboxEmpty>No domain matches.</ComboboxEmpty>
            <ComboboxList>
              {(domain: string) => (
                <ComboboxItem key={domain} value={domain}>
                  {domain}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <FieldDescription>Domains seen in the last 30 days.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox', { name: 'Sender domain' })
    await expect(input).toHaveAccessibleDescription('Domains seen in the last 30 days.')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.keyboard('net')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
    await userEvent.keyboard('{ArrowDown}')
    const option = screen.getByRole('option', { name: 'example.net' })
    await waitFor(() => expect(input).toHaveAttribute('aria-activedescendant', option.id))
    await expect(getComputedStyle(option).outlineWidth).toBe('2px')
    await expect(getComputedStyle(option).outlineStyle).toBe('solid')
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue('example.net')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    // The clear button has a name and gives the focus back.
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
    await expect(input).toHaveValue('')
    await expect(input).toHaveFocus()
    // The empty message is shown when nothing matches.
    await userEvent.keyboard('zzz')
    await expect(await screen.findByText('No domain matches.')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByText('No domain matches.')).toBeNull())
  },
})

/** When the options come from different places, a name above each group helps people choose. */
export const OpenOnPaper = meta.story({
  name: 'Groups',
  globals: { ground: 'light' },
  render: () => (
    <Combobox items={groups} defaultValue="example.net">
      <ComboboxInput aria-label="Sender domain" className="w-60" />
      <ComboboxContent>
        <ComboboxEmpty>No domain matches.</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof groups)[number]) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(domain: string) => (
                  <ComboboxItem key={domain} value={domain}>
                    {domain}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvasElement }) => {
    await openGrouped(canvasElement)
  },
})

/** When the choice is missing or wrong. The message says what to do. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="domain" invalid>
        <FieldLabel>Sender domain</FieldLabel>
        <Combobox items={domains}>
          <ComboboxInput showClear placeholder="Type to search" />
          <ComboboxContent>
            <ComboboxEmpty>No domain matches.</ComboboxEmpty>
            <ComboboxList>
              {(domain: string) => (
                <ComboboxItem key={domain} value={domain}>
                  {domain}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <FieldDescription>Domains seen in the last 30 days.</FieldDescription>
        <FieldError>Choose a domain from the list.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Sender domain' })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this: Choose a domain/)
    await expect(getComputedStyle(input).boxShadow).toBe('rgb(200, 30, 30) 0px 0px 0px 2px inset')
    // The open button keeps its own name in a field, and has no ring of its own.
    const open = await within(canvasElement).findByRole('button', { name: 'Show options' })
    await expect(getComputedStyle(open).boxShadow).not.toContain('rgb(200, 30, 30)')
  },
})

/** When there is nothing to choose yet, with the reason below it. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="domain" disabled>
        <FieldLabel>Sender domain</FieldLabel>
        <Combobox items={domains}>
          <ComboboxInput showClear placeholder="Type to search" />
          <ComboboxContent>
            <ComboboxEmpty>No domain matches.</ComboboxEmpty>
            <ComboboxList>
              {(domain: string) => (
                <ComboboxItem key={domain} value={domain}>
                  {domain}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <FieldDescription>Connect a mailbox first.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Sender domain' })
    await expect(input).toBeDisabled()
    await expect(input).toHaveAccessibleDescription('Connect a mailbox first.')
  },
})

/** The list in the dark mode. */
export const OpenOnMidnight = OpenOnPaper.extend({
  name: 'Groups, dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    await openGrouped(canvasElement)
    await expect(getComputedStyle(document.querySelector('[data-slot="combobox-content"]') as Element).backgroundColor).toBe('rgb(20, 20, 20)')
  },
})

/** The same on a page from right to left. */
export const RightToLeft = OpenOnPaper.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
