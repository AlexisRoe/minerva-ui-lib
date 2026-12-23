import { Field, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Input',
  component: Input,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Inputs() {
  return (
    <div className="flex w-80 flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
      <Field>
        <FieldLabel>Sender</FieldLabel>
        <Input placeholder="name@example.com" type="email" />
      </Field>
      <Field>
        <FieldLabel>Search the quarantine</FieldLabel>
        <Input type="search" />
      </Field>
    </div>
  )
}

/** On a white card on Paper. 16px text, so mobile browsers don't zoom. */
export const OnPaper = meta.story({
  name: 'Input on Paper',
  globals: { ground: 'paper' },
  render: () => <Inputs />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Sender' })
    await expect(getComputedStyle(input).fontSize).toBe('16px')
    await expect(getComputedStyle(input).borderTopLeftRadius).toBe('12px')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('2px')
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('searchbox', { name: 'Search the quarantine' })).toHaveFocus()
  },
})

/** On Night Card. */
export const OnMidnight = meta.story({
  name: 'Input on Midnight',
  globals: { ground: 'night' },
  render: () => <Inputs />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Sender' })
    await expect(getComputedStyle(input).backgroundColor).toBe('rgb(21, 20, 46)')
    await expect(getComputedStyle(input).color).toBe('rgb(255, 255, 255)')
  },
})
