import { Field, FieldDescription, FieldError, FieldItem, FieldLabel } from 'minerva-ui-lib/components/field'
import { RadioGroup, RadioGroupItem } from 'minerva-ui-lib/components/radio-group'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/RadioGroup',
  component: RadioGroup,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const options = [
  { value: 'day', label: 'Every day' },
  { value: 'week', label: 'Every week' },
  { value: 'never', label: 'Never' },
]

function Summary({ invalid = false, disabled = false, defaultValue }: { invalid?: boolean; disabled?: boolean; defaultValue?: string }) {
  return (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid={invalid} disabled={disabled} name="summary">
        <span id="summary-label" className="font-body text-label font-light">
          Send a summary
        </span>
        <RadioGroup aria-labelledby="summary-label" defaultValue={defaultValue}>
          {options.map((option) => (
            <FieldItem key={option.value}>
              <FieldLabel className="flex items-center gap-2">
                <RadioGroupItem value={option.value} />
                {option.label}
              </FieldLabel>
            </FieldItem>
          ))}
        </RadioGroup>
        <FieldDescription>{disabled ? 'Set by your organisation.' : 'It covers your team only.'}</FieldDescription>
        <FieldError>Choose how often.</FieldError>
      </Field>
    </div>
  )
}

/** One tab stop. The arrow keys move and select, and wrap at the ends. */
export const OnPaper = meta.story({
  name: 'RadioGroup on Paper',
  globals: { ground: 'paper' },
  render: () => <Summary defaultValue="week" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('radiogroup', { name: 'Send a summary' })).toHaveAccessibleDescription('It covers your team only.')
    const radio = (name: string) => canvas.getByRole('radio', { name })
    await userEvent.tab()
    await expect(radio('Every week')).toHaveFocus()
    await expect(getComputedStyle(radio('Every week')).outlineWidth).toBe('2px')
    await expect(getComputedStyle(radio('Every week')).backgroundColor).toBe('rgb(36, 36, 36)')
    await userEvent.keyboard('{ArrowDown}')
    await expect(radio('Never')).toHaveFocus()
    await expect(radio('Never')).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{ArrowDown}')
    await expect(radio('Every day')).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(canvas.getByText('Every week'))
    await expect(radio('Every week')).toHaveAttribute('aria-checked', 'true')
    await expect(radio('Every day')).toHaveAttribute('aria-checked', 'false')
    // The target is larger than the dot (spec 6.1, rule 5).
    await expect(Number.parseFloat(getComputedStyle(radio('Never'), '::after').height)).toBeGreaterThanOrEqual(24)
  },
})

/** On Midnight the selected option is white, never violet (P4-1). */
export const OnMidnight = meta.story({
  name: 'RadioGroup on Midnight',
  globals: { ground: 'night' },
  render: () => <Summary defaultValue="week" />,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByRole('radio', { name: 'Every week' })).backgroundColor).toBe('rgb(255, 255, 255)')
  },
})

/** Nothing chosen yet, and an answer is needed. */
export const Invalid = meta.story({
  render: () => <Summary invalid />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radiogroup', { name: 'Send a summary' })).toHaveAccessibleDescription(/Check this: Choose how often/)
    // The ring is on each option, not around the group.
    await expect(getComputedStyle(within(canvasElement).getByRole('radiogroup')).boxShadow).not.toContain('rgb(198, 40, 40)')
    await expect(getComputedStyle(within(canvasElement).getByRole('radio', { name: 'Never' })).boxShadow).toContain('rgb(198, 40, 40)')
  },
})

/** Disabled: the options dim, the text and the reason do not. */
export const Disabled = meta.story({
  render: () => <Summary disabled defaultValue="day" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByText('Never'))
    await expect(canvas.getByRole('radio', { name: 'Every day' })).toHaveAttribute('aria-checked', 'true')
    await expect(getComputedStyle(canvas.getByText('Never')).opacity).toBe('1')
  },
})
